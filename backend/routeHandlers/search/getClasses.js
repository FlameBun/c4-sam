export async function getClasses(req, res) {
  const {
    semester, // "Fall" | "Spring" | "Winter" | "SummerI" | "SummerII"
    year,
    classNum,
    subject,
    courseNum,
    sbcs = [], // ["ARTS" | "DIV" | "USA" |...]
    days = [], // ["mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"]
    keyword, // Search for classes that have the keyword in their course description
    instructor,
    page = 1, // Keep it 10 results per page for now
  } = req.query;

  console.log(req.query);
  return res.status(200).json({ message: "Success", data: [] });
}
