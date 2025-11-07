import PlannedProgramsHeader from "../PlannedProgramsHeader";
import DegreeRequirements from "../cards/DegreeRequirements";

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
        <DegreeRequirements key={degreeRequirements._id} degreeRequirements={degreeRequirements} />
      ))}
    </div>
  );
}
