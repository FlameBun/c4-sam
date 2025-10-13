import axios from "axios";

export async function scrapeCourseCatalog({ term, subjects }) {
  const response = await axios.post("/api/import/course-catalog", { term, subjects });

  return response.data;
}
