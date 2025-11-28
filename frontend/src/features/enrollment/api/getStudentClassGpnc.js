import api from "../../../api/axios";

export async function getStudentClassGpnc() {
  const res = await api.get("/api/registration/classes/edit");
  return res.data.data;
}
