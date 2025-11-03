import api from "../../../api/axios";

export async function getStudentInfo() {
  // const res = await api.get("/api/schedule/find");
  // return res.data.data;
  
  // Return dummy data
  return {
    currentTerm: {
      semester: "Fall",
      semesterOrder: 1,
      year: 2025
    },
    info: {
      major: "Computer Science",
      minor: "Finance",
      plannedMajor: "Applied Mathematics and Statistics",
      plannedMinor: "Data Science"
    },
    plan: {
      plannedGraduationTerm: {
        semester: "Fall",
        semesterOrder: 4,
        year: 2026
      },
      plannedTerms: [
        {
            term: {
                semester: "Spring",
                semesterOrder: 1,
                year: 2025
            },
            workloadLimit: 18,
            plannedCourses: [
              {
                subject: "CSE",
                courseNum: 220,
                workload: 3
              },
              {
                subject: "CSE",
                courseNum: 300,
                workload: 3
              },
              {
                subject: "AMS",
                courseNum: 301,
                workload: 3
              }
            ]
        },
        {
          term: {
            semester: "Fall",
            semesterOrder: 1,
            year: 2025
          },
          workloadLimit: 18,
          plannedCourses: [
            {
              subject: "CSE",
              courseNum: 220,
              workload: 3
            },
            {
              subject: "CSE",
              courseNum: 300,
              workload: 3
            },
            {
              subject: "AMS",
              courseNum: 301,
              workload: 3
            }
          ]
        },
        {
          term: {
            semester: "Spring",
            semesterOrder: 2,
            year: 2026
          },
          workloadLimit: 18,
          plannedCourses: [
            {
              subject: "CSE",
              courseNum: 220,
              workload: 3
            },
            {
              subject: "CSE",
              courseNum: 300,
              workload: 3
            },
            {
              subject: "AMS",
              courseNum: 301,
              workload: 3
            }
          ]
        },
        {
          term: {
            semester: "Summer",
            semesterOrder: 3,
            year: 2026
          },
          workloadLimit: 18,
          plannedCourses: [
            {
              subject: "CSE",
              courseNum: 220,
              workload: 3
            },
            {
              subject: "CSE",
              courseNum: 300,
              workload: 3
            },
            {
              subject: "AMS",
              courseNum: 301,
              workload: 3
            }
          ]
        },
      ]
    }
  };
}
