import { useQuery } from "@tanstack/react-query";
import { getStudentAcademicHistory } from "../api/getStudentAcademicHistory";

export default function AcademicHistoryPage() {
  const { data } = useQuery({
    queryKey: ["student-academic-history"],
    queryFn: () => getStudentAcademicHistory(),
  });

  console.log(data);

  return (
    <>
      <div className="mr-8 ml-15 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
        <div className="mt-10 mb-3 flex border-b text-xs">
          <div className="text-[15px]">ACADEMIC HISTORY</div>
        </div>

        <div>
          <div className="rounded-full bg-[#6B000D]">
            <p className="pl-3 text-[15px] text-white">FALL 2020</p>
          </div>

          {/* sample */}
          <div className="mt-4 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b text-[12px]">
            <div className="text-center">COURSE</div>
            <div className="text-center">TITLE</div>
            <div className="text-center">EARNED</div>
            <div className="text-center">GRADE</div>
            <div className="text-center">POINTS</div>
          </div>

          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] justify-end text-[14px]">
          <div className="col-span-2 text-right">
            <span className="font-bold">Term GPA: </span>4.000
            <span className="mr-10 ml-25 font-bold">Term Total:</span>
          </div>
          <div className="text-center">15.000</div>
          <div className="text-center">15.000</div>
          <div className="text-center">60.000</div>
        </div>

        <div className="mt-3 mb-10 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] justify-end text-[14px]">
          <div className="col-span-2 text-right">
            <span className="font-bold">Cum. GPA: </span>4.000
            <span className="mr-10 ml-25 font-bold">Cum. Total:</span>
          </div>
          <div className="text-center">15.000</div>
          <div className="text-center">15.000</div>
          <div className="text-center">60.000</div>
        </div>

        <div>
          <div className="rounded-full bg-[#6B000D]">
            <p className="pl-3 text-[15px] text-white">SPRING 2021</p>
          </div>

          {/* sample */}
          <div className="mt-4 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b text-[12px]">
            <div className="text-center">COURSE</div>
            <div className="text-center">TITLE</div>
            <div className="text-center">EARNED</div>
            <div className="text-center">GRADE</div>
            <div className="text-center">POINTS</div>
          </div>

          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
          <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
            <div className="text-center">BIO 201</div>
            <div className="text-center">Fundamentals of Biology: Organisms to Ecosystems</div>
            <div className="text-center">3.000</div>
            <div className="text-center">A</div>
            <div className="text-center">12.000</div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] justify-end text-[14px]">
          <div className="col-span-2 text-right">
            <span className="font-bold">Term GPA: </span>4.000
            <span className="mr-10 ml-25 font-bold">Term Total:</span>
          </div>
          <div className="text-center">15.000</div>
          <div className="text-center">15.000</div>
          <div className="text-center">60.000</div>
        </div>

        <div className="mt-3 mb-10 grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] justify-end text-[14px]">
          <div className="col-span-2 text-right">
            <span className="font-bold">Cum. GPA: </span>4.000
            <span className="mr-10 ml-25 font-bold">Cum. Total:</span>
          </div>
          <div className="text-center">15.000</div>
          <div className="text-center">15.000</div>
          <div className="text-center">60.000</div>
        </div>
      </div>
    </>
  );
}
