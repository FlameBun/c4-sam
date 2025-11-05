import { MdAccessTime } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { IoIosAdd } from "react-icons/io";
import { LiaEditSolid } from "react-icons/lia";
import { FaRegTrashAlt } from "react-icons/fa";
import { FaRegCircleCheck } from "react-icons/fa6";
import WaitlistIcon from "../assets/WaitlistIcon";

export default function EnrollmentSection() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex justify-between">
        <div className="w-[70%] text-[15px]">
          <div className="flex items-center border-b">
            <p>MY CLASSES</p>
            <select
              name="dropdown"
              id="dropdown"
              className="ml-5 w-[130px] rounded-full bg-[#6b000d] text-center text-[12px] text-white"
            >
              <option value="Fall 2025" className="bg-white text-black">
                Fall 2025
              </option>
              <option value="Spring 2026" className="bg-white text-black">
                Spring 2026
              </option>
            </select>
          </div>

          <div className="mt-3 flex gap-2 text-[11px]">
            <button
              className="flex w-[100px] cursor-pointer items-center rounded-[7px] border px-1.5 py-1 hover:text-[#6b000d]"
              onClick={() => navigate("/enrollment/class-search")}
            >
              <IoIosAdd className="mr-1 h-[18px] w-[18px]" />
              ADD
            </button>
            <button
              className="flex w-[100px] cursor-pointer items-center rounded-[7px] border px-1.5 py-1 hover:text-[#6b000d]"
              onClick={() => navigate("/enrollment/edit-class")}
            >
              <LiaEditSolid className="mr-1 h-[18px] w-[18px]" />
              EDIT
            </button>
            <button
              className="flex w-[100px] cursor-pointer items-center rounded-[7px] border px-1.5 py-1 hover:text-[#6b000d]"
              onClick={() => navigate("/enrollment/withdraw-class")}
            >
              <FaRegTrashAlt className="mr-1.5" />
              WITHDRAW
            </button>
          </div>

          {/* sample data */}
          <div className="mt-5 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">ENROLLED</div>
          <div>
            <div className="mt-3 grid grid-cols-[0.7fr_1.2fr_3fr_1.75fr_2fr_1.75fr_0.75fr] gap-3 border-b pr-2 pl-4 text-[12px]">
              <div className="text-center"></div>
              <div className="text-center">CLASS</div>
              <div className="text-center">TITLE</div>
              <div className="text-center">TIME</div>
              <div className="text-center">LOCATION</div>
              <div className="text-center">INSTRUCTOR</div>
              <div className="text-center">UNITS</div>
            </div>

            <div className="mt-2 grid grid-cols-[0.7fr_1.2fr_3fr_1.75fr_2fr_1.75fr_0.75fr] gap-3 rounded-[10px] border py-3 pr-2 pl-4 text-[13px]">
              <div className="flex items-center justify-center">
                <FaRegCircleCheck className="h-[14px] w-[14px] text-[#2A8024]" />
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>CSE 416-02</p>
                  <p>(89908)</p>
                </div>
              </div>
              <div className="flex items-center justify-center text-center">
                Software Engineering (Lecture)
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>MoWe</p>
                  <p>3:30PM - 4:50PM</p>
                </div>
              </div>
              <div className="flex items-center justify-center">FREY HALL 317</div>
              <div className="flex items-center justify-center">Scott Stoller</div>
              <div className="flex items-center justify-center">3</div>
            </div>

            <div className="mt-2 grid grid-cols-[0.7fr_1.2fr_3fr_1.75fr_2fr_1.75fr_0.75fr] gap-3 rounded-[10px] border py-3 pr-2 pl-4 text-[13px]">
              <div className="flex items-center justify-center">
                <FaRegCircleCheck className="h-[14px] w-[14px] text-[#2A8024]" />
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>BIO 201-02</p>
                  <p>(89908)</p>
                </div>
              </div>
              <div className="flex items-center justify-center text-center">
                Fundamentals of Biology: Organisms to Ecosystems (Lecture)
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>MoWe</p>
                  <p>3:30PM - 4:50PM</p>
                </div>
              </div>
              <div className="flex items-center justify-center">FREY HALL 317</div>
              <div className="flex items-center justify-center text-center leading-4">
                Christieann Aprea
              </div>
              <div className="flex items-center justify-center">3</div>
            </div>

            <div className="mt-2 grid grid-cols-[0.7fr_1.2fr_3fr_1.75fr_2fr_1.75fr_0.75fr] gap-3 rounded-[10px] border py-3 pr-2 pl-4 text-[13px]">
              <div className="flex items-center justify-center">
                <FaRegCircleCheck className="h-[14px] w-[14px] text-[#2A8024]" />
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>CSE 416-02</p>
                  <p>(89908)</p>
                </div>
              </div>
              <div className="flex items-center justify-center text-center">
                Software Engineering (Lecture)
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>MoWe</p>
                  <p>3:30PM - 4:50PM</p>
                </div>
              </div>
              <div className="flex items-center justify-center">FREY HALL 317</div>
              <div className="flex items-center justify-center">Scott Stoller</div>
              <div className="flex items-center justify-center">3</div>
            </div>
          </div>

          <div className="mt-5 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">
            WAITLISTED
          </div>
          <div>
            <div className="mt-3 grid grid-cols-[0.7fr_1.2fr_3fr_1.75fr_2fr_1.75fr_0.75fr] gap-3 border-b pr-2 pl-4 text-[12px]">
              <div className="text-center"></div>
              <div className="text-center">CLASS</div>
              <div className="text-center">TITLE</div>
              <div className="text-center">TIME</div>
              <div className="text-center">LOCATION</div>
              <div className="text-center">INSTRUCTOR</div>
              <div className="text-center">UNITS</div>
            </div>

            <div className="mt-2 grid grid-cols-[0.7fr_1.2fr_3fr_1.75fr_2fr_1.75fr_0.75fr] gap-3 rounded-[10px] border py-3 pr-2 pl-4 text-[13px]">
              <div className="flex flex-col items-center justify-center">
                <WaitlistIcon />
                <p className="text-[11.5px] text-[#C0610D]">#5 of 40</p>
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>CSE 416-02</p>
                  <p>(89908)</p>
                </div>
              </div>
              <div className="flex items-center justify-center text-center">
                Software Engineering (Lecture)
              </div>
              <div className="flex items-center justify-center text-center leading-4">
                <div>
                  <p>MoWe</p>
                  <p>3:30PM - 4:50PM</p>
                </div>
              </div>
              <div className="flex items-center justify-center">FREY HALL 317</div>
              <div className="flex items-center justify-center">Scott Stoller</div>
              <div className="flex items-center justify-center">3</div>
            </div>
          </div>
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
          <div className="mt-10 border-b text-[15px]">WAIVERS & PERMISSIONS</div>
        </div>
      </div>
    </>
  );
}
