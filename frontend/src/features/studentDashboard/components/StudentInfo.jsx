export default function StudentInfo({ student }) {
  return (
    <div className="flex w-[60%] flex-col">
      <div className="mt-10 mb-3 flex border-b">
        <h2 className="text-[15px]">INFORMATION</h2>
      </div>

      <div className="text-[15px]">
        <p className="text-[12px]">Entry: Fall 2020</p>
        <p>
          <span className="font-bold">Name:</span> Charles Brown
        </p>

        <p>
          <span className="font-bold">ID:</span> 100123456
        </p>

        <p>
          <span className="font-bold">College:</span> CEAS
        </p>

        <p>
          <span className="font-bold">AOI:</span> CSE
        </p>

        <p>
          <span className="font-bold">Major:</span> CSE, AMS
        </p>

        <p>
          <span className="font-bold">Minor:</span> POL
        </p>

        <p>
          <span className="font-bold">Planned Major:</span> AMS
        </p>

        <p>
          <span className="font-bold">Planned Minor:</span> POL
        </p>

        <p>
          <span className="font-bold">GPA:</span> 4.00
        </p>
      </div>

      {/* <div className="text-[15px]">
        <p className="text-[12px]">Entry: {student.universityEntry}</p>
        <p>
          <span className="font-bold">Name:</span> {student.name.first} {student.name.last}
        </p>

        <p>
          <span className="font-bold">ID:</span> {student.sbuId}
        </p>

        {student.collegeAcronym && (
          <p>
            <span className="font-bold">College:</span> {student.collegeAcronym}
          </p>
        )}

        {student.aoi && (
          <p>
            <span className="font-bold">AOI:</span> {student.aoi}
          </p>
        )}

        {student.majors && (
          <p>
            <span className="font-bold">Major:</span>{" "}
            {student.majors.map((major) => `${major.majorName} (${major.degree})`).join(", ")}
          </p>
        )}

        {student.minors && (
          <p>
            <span className="font-bold">Minor:</span>{" "}
            {student.minors.map((minor) => `${minor.minorName}`).join(", ")}
          </p>
        )}

        {student.plannedMajors && (
          <p>
            <span className="font-bold">Planned Major:</span>
            {student.plannedMajors
              .map((plannedMajor) => `${plannedMajor.majorName} (${plannedMajor.degree})`)
              .join(", ")}
          </p>
        )}

        {student.plannedMinors && (
          <p>
            <span className="font-bold">Planned Minor:</span>
            {student.plannedMinors
              .map((plannedMajor) => `${plannedMajor.majorName} (${plannedMajor.degree})`)
              .join(", ")}
          </p>
        )}

        <p>
          <span className="font-bold">GPA:</span> {student.cumGPA}
        </p>
      </div> */}
    </div>
  );
}
