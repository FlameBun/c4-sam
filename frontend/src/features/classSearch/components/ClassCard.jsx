import { useState } from "react";
import { IoIosInformationCircle } from "react-icons/io";

export default function ClassCard({ sbuClass, onUpdateCapacity }) {
  const [isEditing, setIsEditing] = useState(false);
  const [capacity, setCapacity] = useState(sbuClass.enrolledCapacity);

  function handleSave() {
    onUpdateCapacity(sbuClass._id, capacity);
    setIsEditing(false);
  }

  function formatDate(dateValue) {
    const date = new Date(dateValue);
    return date.toLocaleDateString("en-US", { timeZone: "UTC" });
  }

  return (
    <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_2fr_3fr_3fr_2fr_1.25fr_1.25fr_1.5fr] items-center rounded-[10px] border py-2 text-xs">
      <div className="grid place-items-center">
        <IoIosInformationCircle className="h-[18px] w-[18px] text-[#6b000d]" />
      </div>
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
      <div className="text-center">
        {isEditing ? (
          <div className="flex items-center justify-center gap-2">
            <input
              type="text"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-10 rounded border px-1 text-center"
            />
            <button onClick={handleSave} className="rounded">
              Save
            </button>
          </div>
        ) : (
          <button onClick={() => setIsEditing(true)} className="rounded border px-2 py-1">
            Edit
          </button>
        )}
      </div>
    </div>
  );
}
