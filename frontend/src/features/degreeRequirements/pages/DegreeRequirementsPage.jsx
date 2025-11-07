import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import Tab from "../../../components/Tab";
import DeclaredProgramsSection from "../components/tabs/DeclaredProgramsSection";
import PlannedProgramsSection from "../components/tabs/PlannedProgramsSection";
import { getDegreeAdmissionRequirementsStatus } from "../api/getDegreeAdmissionRequirements";

export default function DegreeRequirementsPage() {
  const { tab } = useParams();
  const activeTab = tab === "declared" ? "DECLARED MAJORS/MINORS" : "PLANNED MAJORS/MINORS";

  const { data, isLoading, isError } = useQuery({
    queryKey: ["degreeAdmissionRequirements"],
    queryFn: () => getDegreeAdmissionRequirementsStatus(),
  });

  console.log(data);

  return (
    <div className="flex w-full flex-col overflow-y-auto pr-8 pl-15">
      <div className="mt-10 flex border-b text-[12px]">
        <Tab route="/degree-requirements/declared" activeTab={activeTab}>
          DECLARED MAJORS/MINORS
        </Tab>
        <Tab route="/degree-requirements/planned" activeTab={activeTab}>
          PLANNED MAJORS/MINORS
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
          {activeTab === "DECLARED MAJORS/MINORS" && (
            <DeclaredProgramsSection
              college={data.collegeAcronym}
              majors={data.majors}
              minors={data.minors}
              generalRequirements={data.declaredPrograms.generalRequirements}
              majorDegreeRequirements={data.declaredPrograms.majorDegreeRequirements}
              minorDegreeRequirements={data.declaredPrograms.minorDegreeRequirements}
            />
          )}
          {activeTab === "PLANNED MAJORS/MINORS" && (
            <PlannedProgramsSection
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
