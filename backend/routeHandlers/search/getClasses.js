export async function getClasses(req, res) {
  const {
    term, // { semester: "Fall" | "Spring" | "Winter" | "SummerI" | "SummerII", year: Number }
    classNum,
    subject,
    courseNum,
    sbcs = [], // ["ARTS" | "DIV" | "USA" |...]
    days = [], // ["mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"]
    keyword, // Search for classes that have the keyword in their course description
    instructor,
    page = 1, // Keep it 20 results per page
  } = req.query;
}
