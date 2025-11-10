import api from "../../../api/axios";

export async function getStudentPrograms(requestType) {
  return {
    success: true,
    code: 200,
    programs: [
      { name: "Computer Science" },
      { name: "Mathematics" },
      { name: "Physics" },
    ],
  };
}
