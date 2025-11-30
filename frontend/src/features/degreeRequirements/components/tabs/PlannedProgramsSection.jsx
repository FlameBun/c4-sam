import PlannedProgramsHeader from "../PlannedProgramsHeader";
import ProgramRequirements from "../cards/ProgramRequirements";
import ButtonGroup from "../ButtonGroup";
import Legend from "../Legend";
import { useState } from "react";

export default function PlannedProgramsDegreeRequirementsSection({
  plannedMajors,
  plannedMinors,
  majorDegreeRequirements,
  minorDegreeRequirements,
  majorAdmissionRequirements,
  minorAdmissionRequirements,
}) {
  const [view, setView] = useState("degreeReq");

  return (
    <div className="ml-1 flex grow flex-col gap-5 overflow-y-auto py-6">
      <PlannedProgramsHeader plannedMajors={plannedMajors} plannedMinors={plannedMinors} />

      <div className="mr-3 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-sm">
          <div>Requirements:</div>
          <ButtonGroup view={view} setView={setView} sectionType="planned" />
        </div>
        <Legend />
      </div>

      {majorDegreeRequirements.length + minorDegreeRequirements.length > 0 ? (
        <>
          {view === "degreeReq" &&
            [...majorDegreeRequirements, ...minorDegreeRequirements].map((degreeRequirements) => (
              <ProgramRequirements
                key={degreeRequirements._id}
                programRequirements={degreeRequirements}
              />
            ))}
          {view === "admissionReq" &&
            [...majorAdmissionRequirements, ...minorAdmissionRequirements].map(
              (admissionRequirements) => (
                <ProgramRequirements
                  key={admissionRequirements._id}
                  programRequirements={admissionRequirements}
                />
              ),
            )}
        </>
      ) : (
        <div className="flex grow items-center justify-center text-sm italic">
          Add planned majors or minors to view requirements.
        </div>
      )}
    </div>
  );
}
