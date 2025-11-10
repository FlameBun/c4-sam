import api from "../../../api/axios";

export async function getRegistrationHolds() {
  const res = await api.get("/api/registration/holds");
  return res.data.data;
}
