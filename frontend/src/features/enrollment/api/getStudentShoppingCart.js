import api from "../../../api/axios";

export async function getStudentShoppingCart() {
  const res = await api.get("/api/shoppingCart");
  return res.data.data;
}
