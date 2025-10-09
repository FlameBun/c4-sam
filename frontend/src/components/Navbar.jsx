import { useNavigate } from "react-router-dom";

import DashboardIcon from "../assets/navbarIcons/dashboardIcon";
import EnrollmentIcon from "../assets/navbarIcons/EnrollmentIcon";
import SchedulePlanningIcon from "../assets/navbarIcons/SchedulePlanningIcon";
import DegreeRequirementsIcon from "../assets/navbarIcons/DegreeRequirementsIcon";
import DeclareMajorMinorIcon from "../assets/navbarIcons/DeclareMajorMinorIcon";
import AcademicHistoryIcon from "../assets/navbarIcons/AcademicHistoryIcon";

function Navbar() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex w-[205]">
        <div className="w-[200px] grow rounded-tr-[22.5px] bg-[#6B000d] pl-6">
          <div className="w-[130px] space-y-8 py-15 text-[13.5px] text-white">
            <div className="flex items-center space-x-4" onClick={navigate("/import")}>
              <DashboardIcon />
              <h2>DASHBOARD</h2>
            </div>
            <div className="flex items-center space-x-4">
              <EnrollmentIcon />
              <h2>ENROLLMENT</h2>
            </div>
            <div className="flex w-[130px] items-center space-x-4">
              <SchedulePlanningIcon />
              <h2>SCHEDULE PLANNING</h2>
            </div>
            <div className="flex items-center space-x-4">
              <DegreeRequirementsIcon />
              <h2>DEGREE REQUIREMENTS</h2>
            </div>
            <div className="flex items-center space-x-4">
              <DeclareMajorMinorIcon />
              <h2>DECLARE MAJOR/MINOR</h2>
            </div>
            <div className="flex items-center space-x-4">
              <AcademicHistoryIcon />
              <h2>ACADEMIC HISTORY</h2>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Navbar;
