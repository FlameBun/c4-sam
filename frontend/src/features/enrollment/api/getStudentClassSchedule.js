import api from "../../../api/axios";

export async function getStudentClassSchedule() {
  const res = await api.get("/api/studentClass/classes");
  return res.data.data;
}
