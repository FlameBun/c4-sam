import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getUserSearchCriteria } from "../api/getUserSearchCriteria";

import Tab from "../../../components/Tab";
import UserSearchSection from "./UserSearchSection";

export default function UsersPage() {
  const { role } = useParams();

  const activeTabRoute = role || "students";
  const activeTab = activeTabRoute.toUpperCase();

  // filter state per tab
  const [tabData, setTabData] = useState({
    students: {
      sbuId: "",
      first: "",
      last: "",
      college: null,
      aoi: null,
      major: null,
      minor: null,
      actualGraduationTerm: null,
    },
    instructors: { sbuId: "", first: "", last: "" },
    "academic-advisors": {
      sbuId: "",
      first: "",
      last: "",
      level: null,
      college: null,
      dept: null,
    },
    registrars: { sbuId: "", first: "", last: "" },
  });

  const handleTabDataChange = (newData) => {
    setTabData((prevData) => ({
      ...prevData,
      [activeTabRoute]: { ...prevData[activeTabRoute], ...newData },
    }));
  };

  const { data: studentSearchCriteria, isLoading: loadingStudentSearchCriteria } = useQuery({
    queryKey: ["userSearch", role],
    queryFn: () => getUserSearchCriteria(role),
    enabled: role === "students",
  });

  const { data: advisorSearchCriteria, isLoading: loadingAdvisorSearchCriteria } = useQuery({
    queryKey: ["userSearch", role],
    queryFn: () => getUserSearchCriteria(role),
    enabled: role === "academic-advisors",
  });

  if (loadingStudentSearchCriteria || loadingAdvisorSearchCriteria) {
    return <div>Loading...</div>;
  }

  const roleFilters = {
    students: [
      { name: "sbuId", label: "SBU ID", type: "input" },
      { name: "first", label: "FIRST NAME", type: "input" },
      { name: "last", label: "LAST NAME", type: "input" },
      {
        name: "college",
        label: "COLLEGE",
        type: "select",
        options: studentSearchCriteria?.collegeAcronyms.map((college) => ({
          value: college,
          label: college,
        })),
        placeholder: "Select college...",
      },
      {
        name: "aoi",
        label: "AOI",
        type: "select",
        options: studentSearchCriteria?.areaOfInterests.map((aoi) => ({
          value: aoi,
          label: aoi,
        })),
        placeholder: "Select AOI...",
      },
      {
        name: "major",
        label: "MAJOR",
        type: "select",
        options: studentSearchCriteria?.majors.map((major) => ({
          value: major,
          label: major,
        })),
        placeholder: "Select major...",
      },
      {
        name: "minor",
        label: "MINOR",
        type: "select",
        options: studentSearchCriteria?.minors.map((minor) => ({
          value: minor,
          label: minor,
        })),
        placeholder: "Select minor...",
      },
      {
        name: "actualGraduationTerm",
        label: "GRAD TERM",
        type: "select",
        options: studentSearchCriteria?.actualGraduationTerms.map((gradTerm) => ({
          value: gradTerm,
          label: `${gradTerm.semester} ${gradTerm.year}`,
        })),
        placeholder: "Select term...",
      },
    ],
    instructors: [
      { name: "sbuId", label: "SBU ID", type: "input" },
      { name: "first", label: "FIRST NAME", type: "input" },
      { name: "last", label: "LAST NAME", type: "input" },
    ],
    advisors: [
      { name: "sbuId", label: "SBU ID", type: "input" },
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
      { name: "sbuId", label: "SBU ID", type: "input" },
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
        <Tab route="/search/users/academic-advisors" activeTab={activeTab}>
          ADVISORS
        </Tab>
        <Tab route="/search/users/registrars" activeTab={activeTab}>
          REGISTRARS
        </Tab>
      </div>

      <UserSearchSection
        role={activeTabRoute}
        queryKey={activeTabRoute}
        roleFilters={currentFilters}
        filters={tabData[activeTabRoute]}
        onFilterChange={handleTabDataChange}
      />
    </div>
  );
}
