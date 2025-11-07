import RequirementCard from "../RequirementCard";
import StatusIcon from "../StatusIcon";
import { getSbcFullName } from "../../utils/getSbcFullName";
import { Fragment } from "react";
import Bold from "../Bold";
import DegreeRequirements from "../cards/DegreeRequirements";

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
      <RequirementCard>
        <h2 className="mb-6 text-xl font-bold">Stony Brook Curriculum Requirements</h2>
        <div className="grid grid-cols-[2.5fr_1.2fr_1.75fr_0.6fr_0.6fr_0.8fr] text-sm">
          <h3 className="px-4 py-3.5 font-bold"></h3>
          <h3 className="px-4 py-3.5 font-bold">Course</h3>
          <h3 className="px-4 py-3.5 font-bold">Title</h3>
          <h3 className="px-4 py-3.5 font-bold">Grade</h3>
          <h3 className="px-4 py-3.5 font-bold">Credits</h3>
          <h3 className="px-4 py-3.5 font-bold">Term</h3>

          {generalRequirements.sbcRequirements.requirements.map((requirement) => {
            if (requirement.type === "sbc") {
              return <SbcRequirement key={requirement.sbc} requirement={requirement} />;
            }

            if (requirement.type === "sbcPlusSet") {
              const satisfiedAndInProgressRequirements = [
                ...requirement.satisfiedRequirements,
                ...requirement.inProgressRequirements,
              ];

              return (
                <Fragment key={"sbcPlusSet"}>
                  <div className={`col-span-6 flex gap-4 border-t border-gray-400 px-4 py-3.5`}>
                    <StatusIcon className="mt-0.5 shrink-0 text-base" status={requirement.status} />
                    <h3>{`Pursue Deeper Understanding: Complete 3 of 4 Categories`}</h3>
                  </div>
                  {requirement.status === "satisfied" || requirement.status === "pending"
                    ? satisfiedAndInProgressRequirements.map((sbcPlusRequirement) => (
                        <SbcRequirement
                          key={sbcPlusRequirement.sbc}
                          requirement={sbcPlusRequirement}
                        />
                      ))
                    : requirement.sbcPlusRequirements.map((sbcPlusRequirement) => (
                        <SbcRequirement
                          key={sbcPlusRequirement.sbc}
                          requirement={sbcPlusRequirement}
                        />
                      ))}
                </Fragment>
              );
            }
          })}
          <div className="col-span-6 border-t border-gray-400"></div>
        </div>
      </RequirementCard>
      {[...majorDegreeRequirements, ...minorDegreeRequirements].map((degreeRequirements) => (
        <RequirementCard key={degreeRequirements._id}>
          <DegreeRequirements degreeRequirements={degreeRequirements} />
        </RequirementCard>
      ))}
    </div>
  );
}

/**
 * A React component displaying the status of the specified SBC/SBC+ requirement.
 *
 * @param {{requirement: any}}
 */
function SbcRequirement({ requirement }) {
  const satisfiedAndInProgressClasses = [
    ...requirement.satisfiedClasses,
    ...requirement.inProgressClasses,
  ];

  return (
    <>
      <div
        className={`flex gap-4 border-t border-gray-400 ${
          requirement.type === "sbc" ? "px-4" : "pr-4 pl-11"
        } py-3.5 ${
          // May be necessary to span SBC header cell to the next row
          satisfiedAndInProgressClasses.length === 2 ||
          (satisfiedAndInProgressClasses.length === 1 && requirement.status === "unsatisfied")
            ? "row-span-2"
            : ""
        }`}
      >
        <StatusIcon className="mt-0.5 shrink-0 text-base" status={requirement.status} />
        <h3>{`${requirement.sbc}: ${getSbcFullName(requirement.sbc)}`}</h3>
      </div>
      {satisfiedAndInProgressClasses.map((cls) => (
        <Fragment key={cls._id}>
          <div className="border-t border-gray-400 px-4 py-3.5">
            <div>{`${cls.course.subject} ${cls.course.courseNum}`}</div>
            {cls.type === "transferCourse" ? (
              <div className="text-xs text-gray-600">
                ({cls.universityClass} @ {cls.university})
              </div>
            ) : null}
          </div>
          <div className="border-t border-gray-400 px-4 py-3.5">{`${cls.course.title}`}</div>
          <div className="border-t border-gray-400 px-4 py-3.5">{`${cls.grade ?? ""}`}</div>
          <div className="border-t border-gray-400 px-4 py-3.5">
            {cls.grade ? `${cls.credits}` : `(${cls.credits})`}
          </div>
          <div className="border-t border-gray-400 px-4 py-3.5">
            {cls.type === "sbuClass" ? `${cls.term.semester} ${cls.term.year}` : ""}
          </div>
        </Fragment>
      ))}
      {requirement.status === "unsatisfied" && (
        <>
          <div className="border-t border-gray-400 px-4 py-3.5 font-bold">Still Needed:</div>
          <div className="col-span-4 border-t border-gray-400 px-4 py-3.5">
            {satisfiedAndInProgressClasses.length === 1 ? (
              <>
                <Bold>1</Bold> Class in <Bold>{requirement.sbc}</Bold> or <Bold>1</Bold> Class That
                Partially Fulfills <Bold>{requirement.sbc}</Bold>
              </>
            ) : (
              <>
                <Bold>1</Bold> Class in <Bold>{requirement.sbc}</Bold> or <Bold>2</Bold> Classes
                That Partially Fulfill <Bold>{requirement.sbc}</Bold>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
