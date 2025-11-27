import { useQuery } from "@tanstack/react-query";
import { Navigate, useParams } from "react-router-dom";
import Tab from "../../../components/Tab";
import DeclaredProgramsDegreeRequirementsSection from "../components/tabs/DeclaredProgramsDegreeRequirementsSection";
import PlannedProgramsDegreeRequirementsSection from "../components/tabs/PlannedProgramsDegreeRequirementsSection";
import { getDegreeAdmissionRequirementsStatus } from "../api/getDegreeAdmissionRequirements";

export default function DegreeRequirementsPage() {
  const { tab } = useParams();

  let activeTabLabel;
  switch (tab) {
    case "declared":
      activeTabLabel = "DECLARED PROGRAMS";
      break;
    case "planned":
      activeTabLabel = "PLANNED PROGRAMS";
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
        <Tab route="/degree-requirements/declared" activeTab={activeTabLabel}>
          DECLARED PROGRAMS
        </Tab>
        <Tab route="/degree-requirements/planned" activeTab={activeTabLabel}>
          PLANNED PROGRAMS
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
          {tab === "declared" && (
            <DeclaredProgramsDegreeRequirementsSection
              majors={data.majors}
              minors={data.minors}
              generalRequirements={data.declaredPrograms.generalRequirements}
              majorDegreeRequirements={data.declaredPrograms.majorDegreeRequirements}
              minorDegreeRequirements={data.declaredPrograms.minorDegreeRequirements}
              majorAdmissionRequirements={data.declaredPrograms.majorAdmissionRequirements}
              minorAdmissionRequirements={data.declaredPrograms.minorAdmissionRequirements}
            />
          )}
          {tab === "planned" && (
            <PlannedProgramsDegreeRequirementsSection
              plannedMajors={data.plannedMajors}
              plannedMinors={data.plannedMinors}
              majorDegreeRequirements={data.plannedPrograms.majorDegreeRequirements}
              minorDegreeRequirements={data.plannedPrograms.minorDegreeRequirements}
              majorAdmissionRequirements={data.plannedPrograms.majorAdmissionRequirements}
              minorAdmissionRequirements={data.plannedPrograms.minorAdmissionRequirements}
            />
          )}
        </>
      )}
    </div>
  );
}
