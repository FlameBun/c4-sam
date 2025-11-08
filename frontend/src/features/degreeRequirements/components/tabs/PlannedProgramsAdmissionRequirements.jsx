import PlannedProgramsHeader from "../PlannedProgramsHeader";
import ProgramRequirements from "../cards/ProgramRequirements";

export default function PlannedProgramsAdmissionRequirements({
  plannedMajors,
  plannedMinors,
  majorAdmissionRequirements,
  minorAdmissionRequirements,
}) {
  console.log(majorAdmissionRequirements);

  return (
    <div className="ml-1 flex flex-col gap-5 overflow-y-auto py-6">
      <PlannedProgramsHeader plannedMajors={plannedMajors} plannedMinors={plannedMinors} />
      {[...majorAdmissionRequirements, ...minorAdmissionRequirements].map(
        (admissionRequirements) => (
          <ProgramRequirements
            key={admissionRequirements._id}
            programRequirements={admissionRequirements}
          />
        ),
      )}
    </div>
  );
}
