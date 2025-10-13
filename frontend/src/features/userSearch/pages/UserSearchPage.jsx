import { useParams } from "react-router-dom";
import Select from "react-select";
import Tab from "../../../components/Tab";

export default function UserSearchPage() {
  const { role } = useParams();

  const activeTabRoute = role || "/search/users/students";
  const activeTab = activeTabRoute
    .split("-")
    .map((word) => word.toUpperCase())
    .join(" ");

  const colleges = ["CEAS", "CAS"];
  const collegeOption = colleges.map((college) => ({
    value: college,
    label: college,
  }));

  const majors = ["CSE", "WST", "BIO"];
  const majorOption = majors.map((major) => ({
    value: major,
    label: major,
  }));

  const minors = ["AMS", "ARH"];
  const minorOption = minors.map((minor) => ({
    value: minor,
    label: minor,
  }));

  const gradTerms = ["Fall 2025", "Spring 2026"];
  const gradTermOption = gradTerms.map((gradTerm) => ({
    value: gradTerm,
    label: gradTerm,
  }));

  return (
    <div className="mr-8 ml-15 w-full">
      <div className="mt-10 mb-3 flex border-b text-[12px]">
        <Tab route="/search/users/students" activeTab={activeTab}>
          STUDENTS
        </Tab>
        <Tab route="/search/users/instructors" activeTab={activeTab}>
          INSTRUCTORS
        </Tab>
        <Tab route="/search/users/advisors" activeTab={activeTab}>
          ADVISORS
        </Tab>
        <Tab route="/search/users/registrars" activeTab={activeTab}>
          REGISTRARS
        </Tab>
      </div>

      <div>
        <p className="mb-1 text-[9px] text-[#4b4b4b]">FILTERS</p>
        <div className="flex space-x-4">
          <div>
            <p className="text-[12px]">SBUID:</p>
            <input type="text" className="h-[38px] w-[150px] rounded-md border p-1" />
          </div>

          <div>
            <p className="text-[12px]">NAME:</p>
            <input type="text" className="h-[38px] w-[150px] rounded-md border p-1" />
          </div>

          <div>
            <p className="text-[12px]">COLLEGE:</p>
            <Select
              options={collegeOption}
              className="w-[150px] text-[12px]"
              placeholder="Select college..."
              isClearable
            ></Select>
          </div>

          <div>
            <p className="text-[12px]">MAJOR:</p>
            <Select
              options={majorOption}
              className="w-[150px] text-[12px]"
              placeholder="Select major..."
              isClearable
            ></Select>
          </div>

          <div>
            <p className="text-[12px]">MINOR:</p>
            <Select
              options={minorOption}
              className="w-[150px] text-[12px]"
              placeholder="Select minor..."
              isClearable
            ></Select>
          </div>

          <div>
            <p className="text-[12px]">GRAD TERM:</p>
            <Select
              options={gradTermOption}
              className="w-[150px] text-[12px]"
              placeholder="Select term..."
              isClearable
            ></Select>
          </div>
        </div>
      </div>
    </div>
  );
}
