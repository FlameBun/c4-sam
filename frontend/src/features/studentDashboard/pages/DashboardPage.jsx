import { useQuery } from "@tanstack/react-query";

import StudentInfo from "../components/StudentInfo";
import AuditLog from "../components/AuditLog";
import AcademicCalendar from "../components/AcademicCalendar";
import StudentCourses from "../components/StudentCourses";
import { getStudentDashboard } from "../api/getStudentDashboard";

export default function DashboardPage() {
  const { data, isFetching } = useQuery({
    queryKey: ["student-dashboard"],
    queryFn: () => getStudentDashboard(),
  });

  console.log(data);

  const term = data?.term;
  const student = data?.student;
  const academicCalendar = data?.academicCalendar;
  const classes = data?.classes;

  return (
    <>
      {isFetching ? (
        <div className="flex w-full items-center justify-center">Loading...</div>
      ) : (
        <div className="mr-8 ml-15 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
          <div className="flex justify-between">
            <StudentInfo student={student} />
            <AuditLog />
          </div>

          <div className="mb-10 flex max-h-[500px] justify-between">
            <AcademicCalendar calendar={academicCalendar} />
            <StudentCourses term={term} classes={classes} />
          </div>
        </div>
      )}
    </>
  );
}
