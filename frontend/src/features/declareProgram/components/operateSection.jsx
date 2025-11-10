import { useEffect, useState } from "react";

import Adding from "./adding.jsx";
import Dropping from "./dropping.jsx";
import { getPrograms } from "../api/getPrograms";
import { commitProgramChange } from "../api/commitProgramChange";

export default function OperateSection({ selectType, setSelectType }) {
  const [programs, setPrograms] = useState([]);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [isCommitting, setIsCommitting] = useState(false);

  const handleSubmit = async () => {
    setIsCommitting(true);
    let requestType = "";
    if (selectType === 1) requestType = "add-major";
    if (selectType === 2) requestType = "add-minor";
    if (selectType === 3) requestType = "drop-major";
    if (selectType === 4) requestType = "drop-minor";

    const response = await commitProgramChange(requestType, selectedProgram);
    alert(response.message);
    setIsCommitting(false);
  };

  useEffect(() => {
    const fetchPrograms = async () => {
      if (selectType !== 1 && selectType !== 2) return;
      const type = selectType === 1 ? "major" : "minor";
      const data = await getPrograms(type);
      setPrograms(data);
      setSelectedProgram(null);
    };
    fetchPrograms();

  }, [selectType]);

  return (
    <>
      <div className="mt-3">
        {selectType === 1 || selectType === 2 ? (
          <Adding 
            selectType={selectType} 
            programs={programs.programs || []} 
            selectedProgram={selectedProgram} 
            setSelectedProgram={setSelectedProgram} 
          />
        ) : (
          <Dropping selectType={selectType} />
        )}
      </div>
      
      {selectType !== 0 &&
        <div className="mt-6">
          <button
            className="bg-[#6B000d] text-white text-[14px] py-2 px-4 rounded hover:bg-[#800010] disabled:bg-gray-400 hover:cursor-pointer"
            onClick={handleSubmit}
            disabled={isCommitting}
          >
            Submit
          </button>
        </div>
      }
    </>
  );
}
