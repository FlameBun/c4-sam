import api from "../../../api/axios";

export async function scrapeCourseCatalog({ term, subjects }) {
  const response = await api.post("/api/import/course-catalog", { term, subjects });

  return response.data;
}
