import { useNavigate } from "react-router-dom";

export default function WithdrawClassSection() {
  const navigate = useNavigate();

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
          <option value="Spring 2026" className="bg-white text-black">
            Spring 2026
          </option>
        </select>
      </div>

      {/* sample data */}
      <div className="mt-3 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">ENROLLED</div>
      <div></div>

      <div className="mt-4 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 border-b text-[12px]">
        <div className="text-center">SELECT</div>
        <div className="text-center">CLASS</div>
        <div className="text-center">TITLE</div>
        <div className="text-center">TIME</div>
        <div className="text-center">LOCATION</div>
        <div className="text-center">INSTRUCTOR</div>
        <div className="text-center">UNITS</div>
      </div>

      <div className="mt-2 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 rounded-[10px] border py-2 text-[13px]">
        <div className="flex items-center justify-center">
          <input type="checkbox" id="class" className="h-[14px] w-[14px]" />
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

      <div className="mt-2 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 rounded-[10px] border py-2 text-[13px]">
        <div className="flex items-center justify-center">
          <input type="checkbox" id="class" className="h-[14px] w-[14px]" />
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

      <div className="mt-2 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 rounded-[10px] border py-2 text-[13px]">
        <div className="flex items-center justify-center">
          <input type="checkbox" id="class" className="h-[14px] w-[14px]" />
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

      <div className="mt-5 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">WAITLISTED</div>
      <div></div>

      <div className="mt-4 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 border-b text-[12px]">
        <div className="text-center">SELECT</div>
        <div className="text-center">CLASS</div>
        <div className="text-center">TITLE</div>
        <div className="text-center">TIME</div>
        <div className="text-center">LOCATION</div>
        <div className="text-center">INSTRUCTOR</div>
        <div className="text-center">UNITS</div>
      </div>

      <div className="mt-2 grid grid-cols-[1fr_1.5fr_4fr_2fr_2fr_2fr_1fr] gap-3 rounded-[10px] border py-2 text-[13px]">
        <div className="flex items-center justify-center">
          <input type="checkbox" id="class" className="h-[14px] w-[14px]" />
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

      <div className="mt-5 flex gap-5 text-[13px]">
        <button className="w-[110px] cursor-pointer rounded-[10px] bg-[#6b000d] text-white">
          CONFIRM
        </button>
        <button
          className="w-[110px] cursor-pointer rounded-[10px] border text-[#6b000d]"
          onClick={() => navigate("/enrollment")}
        >
          CANCEL
        </button>
      </div>
    </>
  );
}
