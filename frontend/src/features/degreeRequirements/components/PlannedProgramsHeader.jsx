import StatusIcon from "./StatusIcon";

export default function PlannedProgramsHeader({ plannedMajors, plannedMinors }) {
  return (
    <div className="relative min-h-7 text-sm">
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
      {plannedMajors.length > 0 && (
        <div>
          <span className="font-bold">Planned Majors: </span>
          {plannedMajors.join(", ")}
        </div>
      )}
      {plannedMinors.length > 0 && (
        <div>
          <span className="font-bold">Planned Minors: </span>
          {plannedMinors.join(", ")}
        </div>
      )}
    </div>
  );
}
