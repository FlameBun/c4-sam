import { PiUsersThreeFill } from "react-icons/pi";
import { MdClass } from "react-icons/md";
import { TiDocumentAdd } from "react-icons/ti";
import EnrollmentIcon from "../../assets/navbarIcons/EnrollmentIcon";
import { useNavigate, useLocation } from "react-router-dom";

export default function RegistrarSection() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      <div
        className={`mb-2.5 w-[205px] ${location.pathname.startsWith("/search/users") && "bg-white text-[#6b000d] outline"}`}
      >
        <div
          className="flex h-[53px] w-[130px] cursor-pointer items-center space-x-4 pl-6"
          onClick={() => navigate("/search/users/students")}
        >
          <PiUsersThreeFill className="h-[18px] w-[18px]" />
          <h2>USERS</h2>
        </div>
      </div>

      <div
        className={`mb-2.5 w-[205px] ${location.pathname.startsWith("/course-catalog") && "bg-white text-[#6b000d] outline"}`}
      >
        <div
          className="flex h-[53px] w-[130px] cursor-pointer items-center space-x-4 pl-6"
          onClick={() => navigate("/course-catalog")}
        >
          <MdClass className="h-[30px] w-[30px]" />
          <h2>COURSE CATALOG</h2>
        </div>
      </div>

      <div
        className={`mb-2.5 w-[205px] ${location.pathname.startsWith("/class-search") && "bg-white text-[#6b000d] outline"}`}
      >
        <div
          className="flex h-[53px] cursor-pointer items-center space-x-4 pl-6"
          onClick={() => navigate("/class-search")}
        >
          <EnrollmentIcon
            color={`${location.pathname.startsWith("/class-search") ? "#6B000D" : "white"}`}
            className="h-[18px] w-[18px]"
          />
          <h2>CLASS SEARCH</h2>
        </div>
      </div>

      <div
        className={`mb-2.5 w-[205px] ${location.pathname.startsWith("/import") && "bg-white text-[#6b000d] outline"}`}
      >
        <div
          className="flex h-[53px] cursor-pointer items-center space-x-3 pl-6"
          onClick={() => navigate("/import/user-data")}
        >
          <TiDocumentAdd className="h-[22px] w-[22px]" />
          <h2>IMPORT DATA</h2>
        </div>
      </div>
    </>
  );
}
