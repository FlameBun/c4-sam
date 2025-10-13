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
    const subjects = JSON.parse(req.body.subjects);
  } catch (error) {}
}
