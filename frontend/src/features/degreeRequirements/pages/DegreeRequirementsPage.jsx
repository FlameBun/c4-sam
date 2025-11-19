import { useQuery } from "@tanstack/react-query";
import { Navigate, useParams } from "react-router-dom";
import Tab from "../../../components/Tab";
import DeclaredProgramsDegreeRequirementsSection from "../components/tabs/DeclaredProgramsDegreeRequirementsSection";
import DeclaredProgramsAdmissionRequirementsSection from "../components/tabs/DeclaredProgramsAdmissionRequirements";
import PlannedProgramsDegreeRequirementsSection from "../components/tabs/PlannedProgramsDegreeRequirementsSection";
import PlannedProgramsAdmissionRequirements from "../components/tabs/PlannedProgramsAdmissionRequirements";
import { getDegreeAdmissionRequirementsStatus } from "../api/getDegreeAdmissionRequirements";

export default function DegreeRequirementsPage() {
  const { tab } = useParams();

  let activeTabLabel;
  switch (tab) {
    case "declared-degree-requirements":
      activeTabLabel = "DECLARED PROGRAMS (DEGREE REQ)";
      break;
    case "declared-admission-requirements":
      activeTabLabel = "DECLARED PROGRAMS (ADMISSION REQ)";
      break;
    case "planned-degree-requirements":
      activeTabLabel = "PLANNED PROGRAMS (DEGREE REQ)";
      break;
    case "planned-admission-requirements":
      activeTabLabel = "PLANNED PROGRAMS (ADMISSION REQ)";
      break;
    default:
      activeTabLabel = null;
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["degreeAdmissionRequirements"],
    queryFn: () => getDegreeAdmissionRequirementsStatus(),
    enabled: activeTabLabel !== null,
  });

  // Ensure user inputted the correct path segment after "/degree-requirements"
  if (activeTabLabel === null) {
    return <Navigate to="/404" replace />;
  }

  console.log(data);

  return (
    <div className="flex w-full flex-col overflow-y-auto pr-8 pl-15">
      <div className="mt-10 flex border-b text-[12px]">
        <Tab route="/degree-requirements/declared-degree-requirements" activeTab={activeTabLabel}>
          DECLARED PROGRAMS (DEGREE REQ)
        </Tab>
        <Tab
          route="/degree-requirements/declared-admission-requirements"
          activeTab={activeTabLabel}
        >
          DECLARED PROGRAMS (ADMISSION REQ)
        </Tab>
        <Tab route="/degree-requirements/planned-degree-requirements" activeTab={activeTabLabel}>
          PLANNED PROGRAMS (DEGREE REQ)
        </Tab>
        <Tab route="/degree-requirements/planned-admission-requirements" activeTab={activeTabLabel}>
          PLANNED PROGRAMS (ADMISSION REQ)
        </Tab>
      </div>
      {isError ? (
        <div className="ml-1 flex flex-col gap-5 overflow-y-auto py-6 text-center">
          There was an issue retrieving your degree requirements status.
        </div>
      ) : !data || isLoading ? (
        <div className="ml-1 flex flex-col gap-5 overflow-y-auto py-6 text-center italic">
          Loading....
        </div>
      ) : (
        <>
          {tab === "declared-degree-requirements" && (
            <DeclaredProgramsDegreeRequirementsSection
              majors={data.majors}
              minors={data.minors}
              generalRequirements={data.declaredPrograms.generalRequirements}
              majorDegreeRequirements={data.declaredPrograms.majorDegreeRequirements}
              minorDegreeRequirements={data.declaredPrograms.minorDegreeRequirements}
            />
          )}
          {tab === "declared-admission-requirements" && (
            <DeclaredProgramsAdmissionRequirementsSection
              majors={data.majors}
              minors={data.minors}
              majorAdmissionRequirements={data.declaredPrograms.majorAdmissionRequirements}
              minorAdmissionRequirements={data.declaredPrograms.minorAdmissionRequirements}
            />
          )}
          {tab === "planned-degree-requirements" && (
            <PlannedProgramsDegreeRequirementsSection
              plannedMajors={data.plannedMajors}
              plannedMinors={data.plannedMinors}
              majorDegreeRequirements={data.plannedPrograms.majorDegreeRequirements}
              minorDegreeRequirements={data.plannedPrograms.minorDegreeRequirements}
            />
          )}
          {tab === "planned-admission-requirements" && (
            <PlannedProgramsAdmissionRequirements
              plannedMajors={data.plannedMajors}
              plannedMinors={data.plannedMinors}
              majorAdmissionRequirements={data.plannedPrograms.majorAdmissionRequirements}
              minorAdmissionRequirements={data.plannedPrograms.minorAdmissionRequirements}
            />
          )}
        </>
      )}
    </div>
  );
}
