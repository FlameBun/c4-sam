import DeclaredProgramsHeader from "../DeclaredProgramsHeader";
import GeneralGraduationRequirements from "../cards/GeneralGraduationRequirements";
import SbcRequirements from "../cards/SbcRequirements";
import ProgramRequirements from "../cards/ProgramRequirements";

export default function DeclaredProgramsSection({
  college,
  majors,
  minors,
  generalRequirements,
  majorDegreeRequirements,
  minorDegreeRequirements,
}) {
  return (
    <div className="ml-1 flex flex-col gap-5 overflow-y-auto py-6">
      <DeclaredProgramsHeader
        college={college}
        majors={majors}
        minors={minors}
        generalRequirements={generalRequirements}
      />
      <GeneralGraduationRequirements generalRequirements={generalRequirements} />
      <SbcRequirements generalRequirements={generalRequirements} />
      {[...majorDegreeRequirements, ...minorDegreeRequirements].map((degreeRequirements) => (
        <ProgramRequirements
          key={degreeRequirements._id}
          programRequirements={degreeRequirements}
        />
      ))}
    </div>
  );
}
