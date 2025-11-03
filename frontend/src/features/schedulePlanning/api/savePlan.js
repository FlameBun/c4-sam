import api from "../../../api/axios";

export async function savePlan(plan) {
  // const res = await api.post("/api/schedule/save", { plan });
  // return res.data;

  return { ok: true, status: 200, message: "Saved successfully." };
}
