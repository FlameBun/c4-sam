import api from "../../../api/axios";

/**
 * Fetches general information (e.g., top-level student info, current class schedule, audit log,
 * and academic calendar).
 */
export async function getStudentDashboard() {
  const res = await api.get("/api/dashboard/student");
  return res.data.data;
}
