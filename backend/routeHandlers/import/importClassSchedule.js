import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { importClassScheduleDao } from '../../dao/importClassScheduleDao.js';
import Result from '../../models/Result.js';
import ShareMessage from '../../models/ShareMessage.js';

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
        throw new Error(ShareMessage.SERVER_ERROR);
    inputPDFPath = path.join(tempDir, 'courses.pdf');
    fs.writeFileSync(inputPDFPath, ''); // Create empty file
}

function cleanInputFile() {
    if (null != tempDir && fs.existsSync(tempDir)) 
        fs.rmdirSync(tempDir, { recursive: true });
}

function requestIsValid(req) {
    const subjects = req.body.subjects ? JSON.parse(req.body.subjects) : [];
    return {
        valid: req.file && req.file.mimetype === 'application/pdf' && req.term && Array.isArray(subjects) && req.buffer,
        subjects: subjects
    };
}

export async function importClassSchedule(req, res) {
    const { valid, subjects } = requestIsValid(req);
    if (!valid) return Result.failure(res, 400, ShareMessage.INVALID_REQUEST);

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
            if (code !== 0) {
                console.error(`Executable exited with code ${code}: ${stderr}`);
                return Result.failure(res, 500, 'Failed to parse PDF');
            }

            const parsedData = JSON.parse(stdout);
            const insertResult = importClassScheduleDao(parsedData.courses, subjects, req.body.term);
            if (!insertResult.success) 
                return Result.failure(res, insertResult.code || 500, insertResult.message || 'Failed to import class schedule');
            return Result.success(res);
        });
    } finally {
        // Clean up the temporary file
        cleanInputFile();
    }
};
