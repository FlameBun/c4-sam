import { useQuery } from "@tanstack/react-query";
import { getStudentAcademicHistory } from "../api/getStudentAcademicHistory";
import TermClassCard from "../components/TermClassCard";

export default function AcademicHistoryPage() {
  const { data, isFetching } = useQuery({
    queryKey: ["student-academic-history"],
    queryFn: () => getStudentAcademicHistory(),
  });

  return (
    <>
      {isFetching ? (
        <div className="flex w-full items-center justify-center">Loading...</div>
      ) : (
        <div className="mr-8 ml-15 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
          <div className="mt-10 mb-3 flex border-b text-xs">
            <div className="text-[15px]">ACADEMIC HISTORY</div>
          </div>

          {data.semesters.map((sem) => (
            <div>
              <div className="rounded-full bg-[#6B000D]">
                <p className="pl-3 text-[15px] text-white">{sem.semester}</p>
              </div>

              <div className="mt-4 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b text-[12px]">
                <div className="text-center">COURSE</div>
                <div className="text-center">TITLE</div>
                <div className="text-center">ATTEMPTED</div>
                <div className="text-center">GRADE</div>
                <div className="text-center">POINTS</div>
              </div>

              <div>
                {sem.classes.map((cls) => (
                  <TermClassCard cls={cls} />
                ))}
              </div>

              <div className="mt-3 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] justify-end text-[14px]">
                <div className="col-span-2 text-right">
                  <span className="font-bold">Term GPA: </span>
                  {sem.termGpa}
                  <span className="mr-10 ml-25 font-bold">Term Total:</span>
                </div>
                <div className="text-center">{sem.termCredits}.000</div>
                <div className="text-center"></div>
                <div className="text-center"></div>
              </div>

              <div className="mt-3 mb-10 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] justify-end text-[14px]">
                <div className="col-span-2 text-right">
                  <span className="font-bold">Cum. GPA: </span>
                  {data.cumulativeGpa}
                  <span className="mr-10 ml-25 font-bold">Cum. Total:</span>
                </div>
                <div className="text-center">{data.cumulativeCredits}.000</div>
                <div className="text-center"></div>
                <div className="text-center"></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
