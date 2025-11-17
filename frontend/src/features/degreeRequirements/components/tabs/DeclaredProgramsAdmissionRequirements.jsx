import DeclaredProgramsHeader from "../DeclaredProgramsHeader";
import ProgramRequirements from "../cards/ProgramRequirements";

export default function DeclaredProgramsAdmissionRequirementsSection({
  majors,
  minors,
  majorAdmissionRequirements,
  minorAdmissionRequirements,
}) {
  return (
    <div className="ml-1 flex flex-col gap-5 overflow-y-auto py-6">
      <DeclaredProgramsHeader majors={majors} minors={minors} />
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
