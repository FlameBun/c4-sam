import { MdAccessTime } from "react-icons/md";
import { useNavigate } from "react-router-dom";

export default function EnrollmentSection() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex justify-between">
        <div className="w-[70%] text-[15px]">
          <p className="border-b">MY CLASSES</p>

          <div className="mt-2 text-[12px]">
            <button className="w-[100px] rounded-[7px] border p-1">ADD</button>
            <button className="w-[100px] rounded-[7px] border p-1">EDIT</button>
            <button className="w-[100px] rounded-[7px] border p-1">WITHDRAW</button>
          </div>

          {/* sample data */}
          <div className="mt-2 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">ENROLLED</div>
        </div>

        <div className="w-[25%]">
          {/* enrollment date  */}
          <div className="border-b text-[15px]">ENROLLMENT DATE</div>
          <div className="mt-3.5 flex justify-between">
            <div>
              <p className="text-[15px] text-[#6b000d]">April 2nd, 2025</p>
              <div className="mt-0.5 flex">
                <MdAccessTime />
                <p className="ml-1 text-[12px]">9:00 AM EST</p>
              </div>
            </div>

            <button
              className="flex w-[120px] cursor-pointer items-center justify-center rounded-[10px] bg-[#6b000d] text-[12px] text-white"
              onClick={() => navigate("/enrollment/class-search")}
            >
              <p className="w-[100px] leading-[14px]">Register for Classes</p>
            </button>
          </div>

          {/* registration holds */}
          <div className="mt-10 border-b text-[15px]">REGISTRATION HOLDS</div>

          {/* waivers & permissions */}
          <div className="mt-10 border-b text-[15px]">WAIVERS & PERMISSION</div>
        </div>
      </div>
    </>
  );
}
