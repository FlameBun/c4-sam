import PlannedProgramsHeader from "../PlannedProgramsHeader";
import ProgramRequirements from "../cards/ProgramRequirements";

export default function PlannedProgramsDegreeRequirementsSection({
  plannedMajors,
  plannedMinors,
  majorDegreeRequirements,
  minorDegreeRequirements,
}) {
  return (
    <div className="ml-1 flex flex-col gap-5 overflow-y-auto py-6">
      <PlannedProgramsHeader plannedMajors={plannedMajors} plannedMinors={plannedMinors} />
      {[...majorDegreeRequirements, ...minorDegreeRequirements].map((degreeRequirements) => (
        <ProgramRequirements
          key={degreeRequirements._id}
          programRequirements={degreeRequirements}
        />
      ))}
    </div>
  );
}
