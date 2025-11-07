import StatusIcon from "./StatusIcon";

export default function DeclaredProgramsHeader({ college, majors, minors, generalRequirements }) {
  return (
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
      {majors.length > 0 && (
        <div>
          <span className="font-bold">Majors: </span>
          {majors.join(", ")}
        </div>
      )}
      {minors.length > 0 && (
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
  );
}
