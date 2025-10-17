import api from "../../../api/axios";
import qs from "qs";

/**
 * Fetches users of the specified role with the specified filters and page number applied.
 *
 * @param {"students" | "instructors" | "academic-advisors" | "registrars"} role
 * @param {Record<String, String | null>} filters
 * @param {Number} page
 * @returns {Promise<[*]>} A Promise that resolves to a list of users of the specified role.
 */
export async function getUsers(role, filters, page) {
  const res = await api.get(`/api/search/${role}`, {
    params: { ...filters, page },
    paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" }),
  });

  switch (role) {
    case "students":
      return res.data.data.students;
    case "instructors":
      return res.data.data.instructors;
    case "academic-advisors":
      return res.data.data.academicAdvisors;
    default:
      return res.data.data.registrars;
  }
}
