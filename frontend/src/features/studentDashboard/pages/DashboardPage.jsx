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

  const term = data?.term;
  const student = data?.student;
  const academicCalendar = data?.academicCalendar;
  const auditLog = data?.student?.auditLogEntries;
  const classes = data?.classes;

  return (
    <>
      {/* {isFetching ? (
        <div className="flex w-full items-center justify-center">Loading...</div>
      ) : ( */}
      <div className="mr-8 ml-15 w-full overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex justify-between">
          {/* {student && <StudentInfo student={student} />}
            {auditLog && <AuditLog auditLog={auditLog} />} */}

          <StudentInfo />
          <AuditLog />
        </div>

        <div className="mb-10 flex justify-between">
          {/* {academicCalendar && <AcademicCalendar calendar={academicCalendar} />}
            {classes && <StudentCourses class={classes} term={term} />} */}

          <AcademicCalendar />
          <StudentCourses />
        </div>
      </div>
    </>
  );
}
