export default function ClassCard({ sbuClass }) {
  function formatDate(dateValue) {
    const date = new Date(dateValue);
    return date.toLocaleDateString("en-US", { timeZone: "UTC" });
  }

  return (
    <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_2fr_3fr_3fr_2fr_1.25fr_1.25fr_1.5fr] items-center rounded-[10px] border py-2 text-xs">
      <div className="text-center">i</div>
      <div className="text-center">{sbuClass.classNum}</div>
      <div className="text-center">{sbuClass.section}</div>
      <div className="text-center">{sbuClass.component}</div>
      <div className="text-center">
        <div className="text-center">{sbuClass.days}</div>
        <div className="text-center">
          {sbuClass.startTime} - {sbuClass.endTime}
        </div>
      </div>
      <div className="text-center">
        {sbuClass.location?.building} {sbuClass.location?.room}
      </div>
      <div className="text-center">
        {sbuClass.instructors?.map((instructor) => (
          <div className="text-center">{instructor}</div>
        ))}
      </div>
      <div className="text-center">
        {formatDate(sbuClass.startDate)} - {formatDate(sbuClass.endDate)}
      </div>
      <div className="text-center">{sbuClass.credits}</div>
      <div className="text-center">
        {sbuClass.numEnrolled < sbuClass.enrolledCapacity
          ? "Open"
          : sbuClass.numWaitlist < sbuClass.waitlistCapacity
            ? "Waitlist"
            : "Full"}
      </div>
      <button className="text-center">Select</button>
    </div>
  );
}
