import { useParams } from "react-router-dom";
import Tab from "../../../components/Tab";
import UserSearchPage from "./UserSearchPage";

export default function UsersPage() {
  const { role } = useParams();

  const activeTabRoute = role || "students";
  const activeTab = activeTabRoute.toUpperCase();

  const roleFilters = {
    students: [
      { name: "sbuid", label: "SBUID", type: "input" },
      { name: "first", label: "FIRST NAME", type: "input" },
      { name: "last", label: "LAST NAME", type: "input" },
      {
        name: "college",
        label: "COLLEGE",
        type: "select",
        options: ["CEAS", "CAS"].map((college) => ({ value: college, label: college })),
        placeholder: "Select college...",
      },
      {
        name: "aoi",
        label: "AOI",
        type: "select",
        options: ["CSE", "MEC"].map((aoi) => ({ value: aoi, label: aoi })),
        placeholder: "Select AOI...",
      },
      {
        name: "major",
        label: "MAJOR",
        type: "select",
        options: ["CSE", "WST", "BIO"].map((major) => ({ value: major, label: major })),
        placeholder: "Select major...",
      },
      {
        name: "minor",
        label: "MINOR",
        type: "select",
        options: ["AMS", "ARH"].map((minor) => ({ value: minor, label: minor })),
        placeholder: "Select minor...",
      },
      {
        name: "gradTerm",
        label: "GRAD TERM",
        type: "select",
        options: ["Fall 2025", "Spring 2026"].map((gradTerm) => ({
          value: gradTerm,
          label: gradTerm,
        })),
        placeholder: "Select term...",
      },
    ],
    instructors: [
      { name: "sbuid", label: "SBUID", type: "input" },
      { name: "first", label: "FIRST NAME", type: "input" },
      { name: "last", label: "LAST NAME", type: "input" },
    ],
    advisors: [
      { name: "sbuid", label: "SBUID", type: "input" },
      { name: "first", label: "FIRST NAME", type: "input" },
      { name: "last", label: "LAST NAME", type: "input" },
      {
        name: "level",
        label: "LEVEL",
        type: "select",
        options: ["University", "Department", "College"].map((level) => ({
          value: level,
          label: level,
        })),
        placeholder: "Select level...",
      },
      {
        name: "college",
        label: "COLLEGE",
        type: "select",
        options: ["CEAS", "CAS"].map((college) => ({
          value: college,
          label: college,
        })),
        placeholder: "Select college...",
      },
      {
        name: "dept",
        label: "DEPT",
        type: "select",
        options: ["CSE", "AMS"].map((dept) => ({
          value: dept,
          label: dept,
        })),
        placeholder: "Select dept...",
      },
    ],
    registrars: [
      { name: "sbuid", label: "SBUID", type: "input" },
      { name: "first", label: "FIRST NAME", type: "input" },
      { name: "last", label: "LAST NAME", type: "input" },
    ],
  };

  const currentFilters = roleFilters[activeTabRoute] || roleFilters.students;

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

      <UserSearchPage
        role={activeTabRoute}
        queryKey={activeTabRoute}
        roleFilters={currentFilters}
      />
    </div>
  );
}
