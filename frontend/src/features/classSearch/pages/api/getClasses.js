import api from "../../../../api/axios";

export async function getClasses(filters, term) {
  const res = await api.get("/api/search/classes", {
    params: { ...filters, semester: term.semester, year: term.year },
  });
  return res.data.data;
}
