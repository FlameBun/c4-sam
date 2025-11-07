import { Fragment } from "react";
import StatusIcon from "../StatusIcon";
import Bold from "../Bold";
import RequirementCard from "../RequirementCard";

export default function DegreeRequirements({ degreeRequirements }) {
  return (
    <RequirementCard>
      <h2 className="mb-6 text-xl font-bold">
        {degreeRequirements.type === "majorDegreeRequirements" ||
        degreeRequirements.type === "unknownMajorDegreeRequirements"
          ? `Major in ${degreeRequirements.major.majorName} (${degreeRequirements.major.degree})`
          : `Minor in ${degreeRequirements.minor.minorName}`}
      </h2>
      {degreeRequirements.type === "majorDegreeRequirements" ||
      degreeRequirements.type === "minorDegreeRequirements" ? (
        <>
          <div className="grid grid-cols-[2.5fr_1.2fr_1.75fr_0.6fr_0.6fr_0.8fr] text-sm">
            <h3 className="px-4 py-3.5 font-bold"></h3>
            <h3 className="px-4 py-3.5 font-bold">Course</h3>
            <h3 className="px-4 py-3.5 font-bold">Title</h3>
            <h3 className="px-4 py-3.5 font-bold">Grade</h3>
            <h3 className="px-4 py-3.5 font-bold">Credits</h3>
            <h3 className="px-4 py-3.5 font-bold">Term</h3>

            {degreeRequirements.requirements.map((requirement) => {
              if (
                ["courseSet", "courseSetCreditFulfillment", "courseSetGpaFulfillment"].includes(
                  requirement.type,
                )
              ) {
                return (
                  <CourseSet key={requirement._id} requirement={requirement} nestedLevel={0} />
                );
              } else if (requirement.type === "courseSetCollection") {
                return (
                  <CourseSetCollection
                    key={requirement._id}
                    requirement={requirement}
                    nestedLevel={0}
                  />
                );
              }
            })}
          </div>
          <div className="col-span-6 border-t border-gray-400"></div>
        </>
      ) : (
        <div className="text-center text-sm text-gray-600 italic">
          Degree requirements not found.
        </div>
      )}
    </RequirementCard>
  );
}

/**
 * A React component displaying the status of the provided requirement that is of either type
 * "courseSet", "courseSetCreditFulfillment", or "courseSetGpaFulfillment".
 *
 * @param {{
 *  requirement: any;
 *  nestedLevel: Number;
 * }}
 */
function CourseSet({ requirement, nestedLevel }) {
  const satisfiedAndInProgressClasses = [
    ...requirement.satisfiedClasses,
    ...(requirement.inProgressClasses ?? []), // courseSetGpaFulfillment does not have `inProgressClasses`
  ];

  // Group course numbers by subject in `requirement.courses`
  const subjectToCourseNumsMap = {};
  for (const course of requirement.courses) {
    if (!(course.subject in subjectToCourseNumsMap)) {
      subjectToCourseNumsMap[course.subject] = [];
    }
    subjectToCourseNumsMap[course.subject].push(course.courseNum);
  }

  // Build components that display a string of included courses, such as "CSE 312 or 316 or 416"
  const courseSubjectAndNumbersComponents = [];
  for (const [subject, courseNums] of Object.entries(subjectToCourseNumsMap)) {
    courseSubjectAndNumbersComponents.push(
      <>
        <Bold>{subject}</Bold> {courseNums.join(" or ")}
      </>,
    );
  }

  // Group course numbers by subject in `requirement.excludedCourses`
  const excludedSubjectToCourseNumsMap = {};
  for (const course of requirement.excludedCourses) {
    if (!(course.subject in excludedSubjectToCourseNumsMap)) {
      excludedSubjectToCourseNumsMap[course.subject] = [];
    }
    excludedSubjectToCourseNumsMap[course.subject].push(course.courseNum);
  }

  // Build components that display a string of excluded courses (e.g., "CSE 312 and 316 and 416")
  const excludedCourseSubjectAndNumbersComponents = [];
  for (const [subject, courseNums] of Object.entries(excludedSubjectToCourseNumsMap)) {
    excludedCourseSubjectAndNumbersComponents.push(
      <>
        <Bold>{subject}</Bold> {courseNums.join(" and ")}
      </>,
    );
  }

  // May be necessary to span header cell to the next row
  const rowSpanNum =
    requirement.status === "unsatisfied"
      ? satisfiedAndInProgressClasses.length + 1
      : satisfiedAndInProgressClasses.length;

  let numClassesLeft;
  if (requirement.type === "courseSet") {
    numClassesLeft = requirement.numCoursesRequired - satisfiedAndInProgressClasses.length;
  }

  let numCreditsLeft;
  if (requirement.type === "courseSetCreditFulfillment") {
    numCreditsLeft =
      requirement.numCreditsRequired -
      satisfiedAndInProgressClasses.reduce((totalCredits, cls) => totalCredits + cls.credits, 0);
  }

  return (
    <>
      <div
        className={`flex gap-4 border-t border-gray-400 py-3.5 ${
          nestedLevel === 0
            ? "px-4"
            : nestedLevel === 1
              ? "pr-4 pl-11"
              : nestedLevel === 2
                ? "pr-4 pl-18"
                : ""
        } ${requirement.type === "courseSetGpaFulfillment" && satisfiedAndInProgressClasses === 0 ? "col-span-6" : ""}`}
        style={{ gridRow: `span ${rowSpanNum}` }}
      >
        <StatusIcon className="mt-0.5 shrink-0 text-base" status={requirement.status} />
        <div>
          <h3>{requirement.name}</h3>
          {requirement.type === "courseSetGpaFulfillment" && (
            <div className="grid grid-cols-[1fr_1fr] text-xs text-gray-600">
              <div>GPA Required: {requirement.minGpaRequired}</div>
              <div>Current GPA: {requirement.calculatedGpa}</div>
            </div>
          )}
        </div>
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
      {requirement.status === "unsatisfied" &&
        ["courseSet", "courseSetCreditFulfillment"].includes(requirement.type) && (
          <>
            <div className="border-t border-gray-400 px-4 py-3.5 font-bold">
              {nestedLevel === 0 ? "Still Needed:" : ""}
            </div>
            <div
              className={`col-span-4 border-t border-gray-400 py-3.5 ${
                nestedLevel === 0
                  ? "px-4"
                  : nestedLevel === 1
                    ? "pr-4 pl-9"
                    : nestedLevel === 2
                      ? "pr-4 pl-14"
                      : ""
              }`}
            >
              <Bold>{requirement.type === "courseSet" ? numClassesLeft : numCreditsLeft}</Bold>{" "}
              {requirement.type === "courseSet"
                ? numClassesLeft > 1
                  ? "Classes"
                  : "Class"
                : numCreditsLeft > 1
                  ? "Credits"
                  : "Credit"}{" "}
              in{" "}
              {requirement.courseRanges.map((courseRange, i) => (
                <Fragment key={i}>
                  <Bold>{courseRange.subject}</Bold> {courseRange.courseNumRange[0]}:
                  {courseRange.courseNumRange[1]}{" "}
                  {(i < requirement.courseRanges.length - 1 ||
                    (i === requirement.courseRanges.length - 1 &&
                      courseSubjectAndNumbersComponents.length > 0)) &&
                    " or "}
                </Fragment>
              ))}
              {courseSubjectAndNumbersComponents.map((component, i) => (
                <Fragment key={i}>
                  {component} {i < courseSubjectAndNumbersComponents.length - 1 && " or "}
                </Fragment>
              ))}
              {requirement.excludedCourses.length > 0 && "Except "}
              {excludedCourseSubjectAndNumbersComponents.map((component, i) => (
                <Fragment key={i}>
                  {component} {i < excludedCourseSubjectAndNumbersComponents.length - 1 && " and "}
                </Fragment>
              ))}
            </div>
          </>
        )}
    </>
  );
}

/**
 * A React component displaying the status of the courseSetCollection requirement.
 *
 * @param {{
 *  requirement: any;
 *  nestedLevel: Number;
 * }}
 */
function CourseSetCollection({ requirement, nestedLevel }) {
  const satisfiedAndInProgressCourseSets = [
    ...requirement.satisfiedCourseSets,
    ...requirement.inProgressCourseSets,
  ];

  const numCourseSetsLeft =
    requirement.numCourseSetsRequired - satisfiedAndInProgressCourseSets.length;

  return (
    <>
      <div
        className={`flex gap-4 border-t border-gray-400 py-3.5 ${
          nestedLevel === 0 ? "px-4" : nestedLevel === 1 ? "pr-4 pl-11" : ""
        } ${["satisfied", "pending"].includes(requirement.status) ? "col-span-6" : ""}`}
      >
        <StatusIcon className="mt-0.5 shrink-0 text-base" status={requirement.status} />
        <h3>{requirement.name}</h3>
      </div>
      {requirement.status === "unsatisfied" && (
        <>
          <div className="border-t border-gray-400 px-4 py-3.5 font-bold">
            {nestedLevel === 0 ? "Still Needed:" : ""}
          </div>
          <div
            className={`col-span-4 border-t border-gray-400 py-3.5 ${
              nestedLevel === 0 ? "px-4" : nestedLevel === 1 ? "pr-4 pl-9" : ""
            }`}
          >
            Choose From <Bold>{numCourseSetsLeft}</Bold> of the Following:
          </div>
        </>
      )}
      {["satisfied", "pending"].includes(requirement.status)
        ? satisfiedAndInProgressCourseSets.map((courseSet) => (
            <CourseSet key={courseSet._id} requirement={courseSet} nestedLevel={nestedLevel + 1} />
          ))
        : requirement.courseSets.map((courseSet) => (
            <CourseSet key={courseSet._id} requirement={courseSet} nestedLevel={nestedLevel + 1} />
          ))}
    </>
  );
}
