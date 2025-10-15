import api from "../../../api/axios";

export async function getUserSearchCriteria(role) {
  const res = await api.get(`/api/search/criteria/${role}`);
  return res.data.data.searchCriteria;
}
