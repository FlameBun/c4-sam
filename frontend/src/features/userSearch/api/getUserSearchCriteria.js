import api from "../../../api/axios";

export async function getUserSearchCriteria(role) {
  const data = await api.get(`/api/search/criteria/${role}`);
  return data.searchCriteria;
}
