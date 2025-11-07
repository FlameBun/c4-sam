import StatusIcon from "../StatusIcon";
import SbcRequirements from "../cards/SbcRequirements";
import DegreeRequirements from "../cards/DegreeRequirements";
import GeneralGraduationRequirements from "../cards/GeneralGraduationRequirements";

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
      <div className="relative text-sm">
        <div className="absolute top-0 right-3 flex gap-6 rounded-sm border px-4 py-0.5">
          <div className="flex items-center gap-2">
            <StatusIcon className="text-base" status="satisfied" />
            <div>Satisfied</div>
          </div>
          <div className="flex items-center gap-2">
            <StatusIcon className="text-base" status="pending" />
            <div>Pending</div>
          </div>
          <div className="flex items-center gap-2">
            <StatusIcon className="text-base" status="unsatisfied" />
            <div>Unsatisfied</div>
          </div>
        </div>
        {college && (
          <div>
            <span className="font-bold">College: </span>
            {college}
          </div>
        )}
        {majors && (
          <div>
            <span className="font-bold">Majors: </span>
            {majors.join(", ")}
          </div>
        )}
        {minors && (
          <div>
            <span className="font-bold">Minors: </span>
            {minors.join(", ")}
          </div>
        )}
        <div>
          <span className="font-bold">Cumulative GPA: </span>
          {generalRequirements.gpaRequirement.cumGpa.toFixed(2)}
        </div>
      </div>
      <GeneralGraduationRequirements generalRequirements={generalRequirements} />
      <SbcRequirements generalRequirements={generalRequirements} />
      {[...majorDegreeRequirements, ...minorDegreeRequirements].map((degreeRequirements) => (
        <DegreeRequirements key={degreeRequirements._id} degreeRequirements={degreeRequirements} />
      ))}
    </div>
  );
}
