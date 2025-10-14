export async function scrapeCourseCatalog(req, res) {
  const semester = req.body.term.semester; // "Winter" | "Spring" | "SummerI" | "SummerII" | "Fall"
  const year = req.body.term.year;

  // The subjects to extract from the class schedule (e.g., ["CSE", "AMS", "PSY",...])
  const subjects = req.body.subjects;
}
