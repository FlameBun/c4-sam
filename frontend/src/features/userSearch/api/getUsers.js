import api from "../../../api/axios";
import qs from "qs";

/**
 * Fetches users of the specified role with the specified filters and page number applied.
 *
 * @param {"students" | "instructors" | "academic-advisors" | "registrars"} role
 * @param {*} filters
 * @param {Number} page
 * @returns {Promise<[*]>} A Promise that resolves to a list of users of the specified role.
 */
export async function getUsers(role, filters, page) {
  const res = await api.get(`/api/search/${role}`, {
    params: { ...filters, page },
    paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" }),
  });
  return res.data.data;
}
