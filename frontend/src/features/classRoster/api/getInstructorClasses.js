import api from "../../../api/axios";

export async function getInstructorClasses() {
  const res = await api.get("/api/instructor/classes");
  return res.data.data;
}
