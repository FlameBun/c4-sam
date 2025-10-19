import api from "../../../api/axios";

/**
 * Fetches all classes the student has taken
 */
export async function getStudentAcademicHistory() {
  const res = await api.get("/api/academic-history");
  return res.data.data;
}
