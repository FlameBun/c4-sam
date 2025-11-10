import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getStudentClassSchedule } from "../api/getStudentClassSchedule";
import { useState } from "react";
import { dropEnrolledClasses } from "../api/dropEnrolledClasses";
import toast from "react-hot-toast";

export default function WithdrawClassSection() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedClassIds, setSelectedClassIds] = useState([]);

  const { data, isFetching } = useQuery({
    queryKey: ["student-classes"],
    queryFn: () => getStudentClassSchedule(),
  });

  function handleCheckboxChange(classId) {
    setSelectedClassIds((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId],
    );
  }

  const dropClassMutation = useMutation({
    mutationFn: (classIds) => dropEnrolledClasses({ classIds }),
    onSuccess: () => {
      queryClient.invalidateQueries(["student-classes"]);
      setSelectedClassIds([]);
    },
    onError: () => {
      toast.error("Failed to withdraw from class(es)");
    },
  });

  console.log(data);

  return (
    <>
      <div className="flex items-center border-b text-[15px]">
        <p>WITHDRAW CLASS</p>
        <select
          name="dropdown"
          id="dropdown"
          className="ml-5 w-[130px] rounded-full bg-[#6b000d] text-center text-[12px] text-white"
        >
          <option value="Fall 2025" className="bg-white text-black">
            Fall 2025
          </option>
        </select>
      </div>

      {isFetching ? (
        <div className="flex h-[50vh] items-center justify-center">Loading...</div>
      ) : (
        <>
          {data.enrolledClassQuery.length > 0 && (
            <>
              <div className="mt-3 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">
                ENROLLED
              </div>

              <div className="mt-4 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 border-b text-[12px]">
                <div className="text-center">SELECT</div>
                <div className="text-center">CLASS</div>
                <div className="text-center">TITLE</div>
                <div className="text-center">TIME</div>
                <div className="text-center">LOCATION</div>
                <div className="text-center">INSTRUCTOR</div>
                <div className="text-center">UNITS</div>
              </div>

              {data.enrolledClassQuery.map((enrolledClass) => (
                <div className="mt-2 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 rounded-[10px] border py-2 text-[13px]">
                  <div className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      id="class"
                      className="h-[14px] w-[14px]"
                      checked={selectedClassIds.includes(enrolledClass._id)}
                      onChange={() => handleCheckboxChange(enrolledClass._id)}
                    />
                  </div>
                  <div className="flex items-center justify-center text-center leading-4">
                    <div>
                      <p>
                        {enrolledClass.course.subject} {enrolledClass.course.courseNum}-
                        {enrolledClass.section}
                      </p>
                      <p>{enrolledClass.classNum !== null && `(${enrolledClass.classNum})`}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center text-center">
                    {enrolledClass.course.title} ({enrolledClass.component})
                  </div>
                  <div className="flex items-center justify-center text-center leading-4">
                    <div>
                      <p>{enrolledClass.days}</p>
                      <p>
                        {enrolledClass.startTime} - {enrolledClass.endTime}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center">
                    {enrolledClass.location.building} {enrolledClass.location.room}
                  </div>
                  <div className="flex items-center justify-center">
                    {enrolledClass.instructors.map((instructor) => (
                      <p>{instructor}</p>
                    ))}
                  </div>
                  <div className="flex items-center justify-center"></div>
                </div>
              ))}
            </>
          )}

          {data.waitlistClassQuery.length > 0 && (
            <>
              <div className="mt-5 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">
                WAITLISTED
              </div>

              <div className="mt-4 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 border-b text-[12px]">
                <div className="text-center">SELECT</div>
                <div className="text-center">CLASS</div>
                <div className="text-center">TITLE</div>
                <div className="text-center">TIME</div>
                <div className="text-center">LOCATION</div>
                <div className="text-center">INSTRUCTOR</div>
                <div className="text-center">UNITS</div>
              </div>

              {data.waitlistClassQuery.map((waitlistedClass) => (
                <div className="mt-2 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 rounded-[10px] border py-2 text-[13px]">
                  <div className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      id="class"
                      className="h-[14px] w-[14px]"
                      checked={selectedClassIds.includes(waitlistedClass._id)}
                      onChange={() => handleCheckboxChange(waitlistedClass._id)}
                    />
                  </div>
                  <div className="flex items-center justify-center text-center leading-4">
                    <div>
                      <p>
                        {waitlistedClass.course.subject} {waitlistedClass.course.courseNum}-
                        {waitlistedClass.section}
                      </p>
                      <p>{waitlistedClass.classNum !== null && `(${waitlistedClass.classNum})`}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center text-center">
                    {waitlistedClass.course.title} ({waitlistedClass.component})
                  </div>
                  <div className="flex items-center justify-center text-center leading-4">
                    <div>
                      <p>{waitlistedClass.days}</p>
                      <p>
                        {waitlistedClass.startTime} - {waitlistedClass.endTime}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center">
                    {waitlistedClass.location.building} {waitlistedClass.location.room}
                  </div>
                  <div className="flex items-center justify-center">
                    {waitlistedClass.instructors.map((instructor) => (
                      <p>{instructor}</p>
                    ))}
                  </div>
                  <div className="flex items-center justify-center"></div>
                </div>
              ))}
            </>
          )}

          {data.enrolledClassQuery.length > 0 || data.waitlistClassQuery.length > 0 ? (
            <div className="mt-5 flex gap-5 text-[13px]">
              <button
                className="w-[110px] cursor-pointer rounded-[10px] bg-[#6b000d] text-white"
                onClick={() => dropClassMutation.mutate(selectedClassIds)}
              >
                CONFIRM
              </button>
              <button
                className="w-[110px] cursor-pointer rounded-[10px] border text-[#6b000d]"
                onClick={() => navigate("/enrollment")}
              >
                CANCEL
              </button>
            </div>
          ) : (
            <div className="flex h-[50vh] items-center justify-center text-[13px] text-[#6b000d]">
              No Classes
            </div>
          )}
        </>
      )}
    </>
  );
}
