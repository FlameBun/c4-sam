import RequirementCard from "../RequirementCard";
import StatusIcon from "../StatusIcon";

export default function GeneralGraduationRequirements({ generalRequirements }) {
  return (
    <RequirementCard>
      <h2 className="mb-9 text-xl font-bold">General Graduation Requirements</h2>
      <div className="flex gap-2 border-t border-gray-400 px-5 py-3.5">
        <StatusIcon
          className="mt-0.5 shrink-0 text-base"
          status={generalRequirements.gpaRequirement.status}
        />
        <div className="grow">
          <div className="text-sm">Minimum GPA Requirement</div>
          <div className="grid grid-cols-[0.175fr_0.175fr] text-xs text-gray-600">
            <div>{`GPA Required: ${generalRequirements.gpaRequirement.minGpa.toFixed(2)}`}</div>
            <div>{`Current GPA: ${generalRequirements.gpaRequirement.cumGpa.toFixed(2)}`}</div>
          </div>
        </div>
      </div>
      <div className="flex gap-2 border-t border-gray-400 px-5 py-3.5">
        <StatusIcon
          className="mt-0.5 shrink-0 text-base"
          status={generalRequirements.creditRequirement.status}
        />
        <div className="grow">
          <div className="text-sm">Minimum Credit Requirement</div>
          <div className="grid grid-cols-[0.175fr_0.175fr] text-xs text-gray-600">
            <div>{`Credits Required: ${generalRequirements.creditRequirement.minCredits}`}</div>
            <div>{`Credits Applied: ${generalRequirements.creditRequirement.cumCredits}`}</div>
          </div>
        </div>
      </div>
      <div className="flex gap-2 border-t border-gray-400 px-5 py-3.5">
        <StatusIcon
          className="mt-0.5 shrink-0 text-base"
          status={generalRequirements.upperDivisionCreditRequirement.status}
        />
        <div className="grow">
          <div className="text-sm">Upper Division Credit Requirement</div>
          <div className="grid grid-cols-[0.175fr_0.175fr] text-xs text-gray-600">
            <div>{`Credits Required: ${generalRequirements.upperDivisionCreditRequirement.minUpperDivisionCredits}`}</div>
            <div>{`Credits Applied: ${generalRequirements.upperDivisionCreditRequirement.upperDivisionCredits}`}</div>
          </div>
        </div>
      </div>
      <div className="flex gap-2 border-y border-gray-400 px-5 py-3.5">
        <StatusIcon
          className="mt-0.5 shrink-0 text-base"
          status={generalRequirements.sbcRequirements.status}
        />
        <div className="grow text-sm">Stony Brook Curriculum Requirements</div>
      </div>
    </RequirementCard>
  );
}
