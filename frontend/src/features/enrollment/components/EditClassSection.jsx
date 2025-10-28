import { useNavigate } from "react-router-dom";

export default function EditClassSection() {
  const navigate = useNavigate();

  return (
    <div>
      <div className="flex items-center border-b text-[15px]">
        <p>EDIT CLASS</p>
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
      <div className="mt-4 grid grid-cols-[1fr_4fr_2fr_2fr_2fr_1fr_3fr] gap-3 border-b px-3 text-[12px]">
        <div className="text-center">CLASS</div>
        <div className="text-center">TITLE</div>
        <div className="text-center">TIME</div>
        <div className="text-center">LOCATION</div>
        <div className="text-center">INSTRUCTOR</div>
        <div className="text-center">UNITS</div>
        <div className="text-center">GRADING</div>
      </div>

      <div className="mt-2 grid grid-cols-[1fr_4fr_2fr_2fr_2fr_1fr_3fr] gap-3 rounded-[10px] border p-3 text-[13px]">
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
        <div className="flex items-center justify-center">
          <select name="gpnc" id="gpnc" className="w-[200px] border px-1 py-0.5">
            <option value="A">A Through F Undergraduate</option>
            <option value="A">A graded; P=other Passing; F=NC</option>
            <option value="A">A- or higher; lower=P; F=NC </option>
            <option value="A">B+ or higher; lower=P; F=NC</option>
            <option value="A">B or higher; lower=P; F=NC</option>
            <option value="A">B- or higher; lower=P; F=NC</option>
            <option value="A">C+ or higher; lower=P; F=NC</option>
            <option value="A">C or higher; lower=P; F=NC</option>
            <option value="A">C- or higher; lower=P; F=NC</option>
            <option value="A">D+ or higher; lower=P; F=NC</option>
            <option value="A">D or higher; F=NC</option>
          </select>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-[1fr_4fr_2fr_2fr_2fr_1fr_3fr] gap-3 rounded-[10px] border p-3 text-[13px]">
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
        <div className="flex items-center justify-center">
          <select name="gpnc" id="gpnc" className="w-[200px] border px-1 py-0.5">
            <option value="A">A Through F Undergraduate</option>
          </select>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-[1fr_4fr_2fr_2fr_2fr_1fr_3fr] gap-3 rounded-[10px] border p-3 text-[13px]">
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
        <div className="flex items-center justify-center">
          <select name="gpnc" id="gpnc" className="w-[200px] border px-1 py-0.5">
            <option value="A">A Through F Undergraduate</option>
          </select>
        </div>
      </div>

      <div className="mt-5 flex gap-5 text-[13px]">
        <button className="w-[110px] cursor-pointer rounded-[10px] bg-[#6b000d] text-white">
          SAVE
        </button>
        <button
          className="w-[110px] cursor-pointer rounded-[10px] border text-[#6b000d]"
          onClick={() => navigate("/enrollment")}
        >
          CANCEL
        </button>
      </div>
    </div>
  );
}
