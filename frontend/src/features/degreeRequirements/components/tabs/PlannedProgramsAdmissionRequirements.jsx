import PlannedProgramsHeader from "../PlannedProgramsHeader";

export default function PlannedProgramsAdmissionRequirements({
  plannedMajors,
  plannedMinors,
  majorAdmissionRequirements,
  minorAdmissionRequirements,
}) {
  return (
    <div className="ml-1 flex flex-col gap-5 overflow-y-auto py-6">
      <PlannedProgramsHeader plannedMajors={plannedMajors} plannedMinors={plannedMinors} />
    </div>
  );
}
