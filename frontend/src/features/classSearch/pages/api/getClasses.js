import api from "../../../../api/axios";

export async function getClasses(filters, term, page) {
  const res = await api.get("/api/search/classes", {
    params: { ...filters, semester: term.semester, year: term.year, page: page },
  });
  return res.data.data;
}
