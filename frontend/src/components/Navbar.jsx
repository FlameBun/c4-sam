import DashboardIcon from "../assets/navbarIcons/dashboardIcon";

function Navbar() {
  return (
    <>
      <div className="h-screen w-[205px] rounded-tr-[22.5px] bg-[#6B0009]">
        <div className="w-[83px] pt-10 text-[13.5px] text-white">
          <div className="flex">
            <DashboardIcon />
            <h2>DASHBOARD</h2>
          </div>
          <div>
            <h2>ENROLLMENT</h2>
          </div>
          <div>
            <h2>SCHEDULE PLANNING</h2>
          </div>
          <div>
            <h2>DEGREE REQUIREMENTS</h2>
          </div>
          <div>
            <h2>DECLARE MAJOR/MINOR</h2>
          </div>
          <div>
            <h2>ACADEMIC HISTORY</h2>
          </div>
        </div>
      </div>
    </>
  );
}

export default Navbar;
