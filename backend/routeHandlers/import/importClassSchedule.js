import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get root directory of the project
const rootDir = path.resolve(__dirname, '../../..');
const backendDir = path.join(rootDir, 'backend');

const scriptPath = path.join(backendDir, 'scripts', 'class_schedule_parser.exe');

// Buffer file for the PDF to be read by the executable
let tempDir = null;
let inputPDFPath = null;

function createInputFile() {
    tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) 
        fs.mkdirSync(tempDir, { recursive: true });
    if (!fs.existsSync(tempDir)) 
        throw new Error('System error occurred');
    inputPDFPath = path.join(tempDir, 'courses.pdf');
    fs.writeFileSync(inputPDFPath, ''); // Create empty file
}

function cleanInputFile() {
    if (null != tempDir && fs.existsSync(tempDir)) 
        fs.rmdirSync(tempDir, { recursive: true });
}

export async function importClassSchedule(req, res) {
    try {
        // PDF file info
        const file = req.file;
        // (Shape of data in "file" variable)
        // file = {
        //   fieldname: "file",
        //   originalname: "document.pdf",
        //   encoding: "7bit",
        //   mimetype: "application/pdf",
        //   buffer: <Buffer 25 50 44 46 ...>, // raw binary contents of the file
        //   size: 48293
        // };

        // The subjects to extract from the class schedule (e.g., ["CSE", "AMS", "PSY",...])
        // const subjects = JSON.parse(req.body.subjects);

        
        if (!file) return res.status(400).json({ error: 'No file uploaded' });

        // 1. Prepare a temporary directory for the PDF buffer
        createInputFile();

        // 2. Insert the PDF buffer into the file
        fs.writeFileSync(inputPDFPath, file.buffer);

        // 3. Spawn a child process to run the executable
        const process = spawn(scriptPath, [inputPDFPath]);

        let stdout = '';
        let stderr = '';

        // 4. Capture output and errors
        process.stdout.on('data', (data) => {
            stdout += data.toString();
        });
        process.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        // 5. Handle process completion
        process.on('close', (code) => {
            // Clean up the temporary file
            cleanInputFile();

            if (code !== 0) {
                console.error(`Executable exited with code ${code}: ${stderr}`);
                return res.status(500).json({ error: 'Failed to parse PDF', details: stderr });
            }

            try {
                const parsedData = JSON.parse(stdout);
                console.log('done');
                return res.status(200).json({ data: parsedData });
            } catch (parseError) {
                console.error('Failed to parse executable output:', parseError);
                return res.status(500).json({ 
                    error: 'Invalid JSON from executable', 
                    rawOutput: stdout 
                });
            }
        });
    } catch (error) {
        console.error('Error in importClassSchedule:', error);
        cleanInputFile();
        return res.status(500).json({ error: 'Server error' });
    }
};
