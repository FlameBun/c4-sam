import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CiSearch } from "react-icons/ci";
import Select from "react-select";
import { sbcs } from "../utils/sbcs";
import { days } from "../utils/days";
import { getClasses } from "../api/getClasses";
import ClassCard from "../components/ClassCard";
import Pagination from "@mui/material/Pagination";

export default function ClassSearchPage() {
  const filterConfigs = [
    { name: "classNum", label: "CLASS NUMBER", type: "input" },
    { name: "subject", label: "SUBJECT", type: "input" },
    { name: "courseNum", label: "COURSE NUMBER", type: "input" },
    {
      name: "sbcs",
      label: "SBCS",
      type: "multiSelect",
      isMulti: true,
      options: sbcs.map((sbc) => ({ value: sbc, label: sbc })),
      placeholder: "Select SBCs...",
    },
    {
      name: "days",
      label: "DAYS",
      type: "multiSelect",
      isMulti: true,
      options: days.map((day) => ({ value: day.toLowerCase(), label: day })),
      placeholder: "Select days...",
    },
    { name: "instructor", label: "INSTRUCTOR", type: "input" },
    { name: "keyword", label: "KEYWORD", type: "input" },
  ];

  // Map of filter name to filter value
  const [filters, setFilters] = useState(
    Object.fromEntries(
      filterConfigs.map((filterConfig) =>
        filterConfig.type === "multiSelect" ? [filterConfig.name, []] : [filterConfig.name, ""],
      ),
    ),
  );

  const handleFilterValueChange = (name, value) => {
    setFilters((filter) => ({ ...filter, [name]: value }));
  };

  const [page, setPage] = useState(1);

  const { data, isFetching, refetch } = useQuery({
    queryKey: ["classSearch", JSON.stringify(filters), page],
    queryFn: async () => getClasses(filters, { semester: "Fall", year: 2025 }, page),
    initialData: [],
    enabled: false,
  });

  console.log(data);

  const handleSearch = () => {
    setPage(1);
    refetch();
  };

  return (
    <div className="mr-8 ml-15 w-full">
      <div className="mt-10 mb-3 flex border-b text-xs">
        <div className="text-[15px]">CLASS SEARCH</div>
      </div>
      <div>
        <p className="mb-0.5 text-[9px] text-[#4b4b4b]">FILTERS</p>
        <div className="mb-8 flex items-center space-x-3 gap-y-2.5">
          {filterConfigs.map((filterConfig) =>
            filterConfig.type === "multiSelect" ? (
              <div key={filterConfig.name}>
                <p className="text-xs">{filterConfig.label}:</p>
                <Select
                  key={filterConfig.name}
                  className={"w-60 text-xs"}
                  label={filterConfig.label}
                  placeholder={filterConfig.placeholder}
                  options={filterConfig.options}
                  value={filters[filterConfig.name]}
                  isMulti={filterConfig.isMulti}
                  onChange={(value) => handleFilterValueChange(filterConfig.name, value)}
                  styles={{
                    control: (base) => ({
                      ...base,
                      minHeight: "26px", // sets a consistent height
                      height: "26px", // fixes height
                      overflow: "hidden", // hides vertical overflow
                    }),
                    valueContainer: (base) => ({
                      ...base,
                      height: "26px",
                      padding: "0 6px",
                      display: "flex",
                      flexWrap: "nowrap",
                      overflowX: "auto",
                      scrollbarWidth: "none",
                    }),
                    multiValue: (base) => ({
                      ...base,
                      height: "20px",
                      flex: "0 0 auto",
                      alignItems: "center",
                      margin: "2px 2px",
                    }),
                    indicatorsContainer: (base) => ({
                      ...base,
                      height: "26px",
                    }),
                  }}
                />
              </div>
            ) : (
              <div key={filterConfig.name}>
                <p className="text-xs">{filterConfig.label}:</p>
                <input
                  type="text"
                  className="h-[26px] w-[110px] rounded-md border p-1.5 text-[12px]"
                  value={filters[filterConfig.name]}
                  onChange={(e) => handleFilterValueChange(filterConfig.name, e.target.value)}
                />
              </div>
            ),
          )}
          <button
            className="flex h-[26px] w-[26px] cursor-pointer items-center justify-center self-end"
            onClick={handleSearch}
          >
            <CiSearch className="h-[20px] w-[20px]" />
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-[0.5fr_1fr_1fr_1fr_2fr_3fr_3fr_2fr_1.25fr_1.25fr_1.5fr] gap-0 border-b text-xs">
        <div className="text-center"></div>
        <div className="text-center">NUM.</div>
        <div className="text-center">SEC.</div>
        <div className="text-center">CMP.</div>
        <div className="text-center">TIME</div>
        <div className="text-center">LOCATION</div>
        <div className="text-center">INSTRUCTOR</div>
        <div className="text-center">MEETING DATES</div>
        <div className="text-center">CREDITS</div>
        <div className="text-center">STATUS</div>
        <div className="text-center"></div>
      </div>

      {/* <div className="text-[9px]">X Results</div> */}
      <div className="overflow-auto-y flex flex-col gap-y-1.5">
        {isFetching ? (
          <div>Loading...</div>
        ) : (
          <>
            {data.classes?.map((sbuClass) => (
              <>
                <div className="rounded-full bg-[#6b000d] pl-2 text-xs text-white">
                  {sbuClass.subject} {sbuClass.courseNum}
                </div>

                {sbuClass.sections.map((section) => (
                  <>
                    <ClassCard sbuClass={section} />

                    {section.associatedSections?.length > 0 &&
                      section.associatedSections.map((associatedSect) => (
                        <ClassCard sbuClass={associatedSect} />
                      ))}
                  </>
                ))}
              </>
            ))}
            <Pagination
              count={10}
              page={page}
              onChange={(event, value) => {
                setPage(value);
                refetch();
              }}
              className="mt-5 mb-5 flex justify-center"
            />
          </>
        )}
      </div>
      {/* Example of a ClassCards in display */}
      {/* <div className="overflow-auto-y flex h-3 flex-col gap-y-1.5">
        <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_3fr_3fr_2fr_2fr_1fr_1fr_2fr] items-center rounded-[10px] border py-1 text-xs">
          <div className="text-center">i</div>
          <div className="text-center">89553</div>
          <div className="text-center">01</div>
          <div className="text-center">LEC</div>
          <div className="text-center">
            <div className="text-center">TuTh</div>
            <div className="text-center">2:00 - 3:20PM</div>
          </div>
          <div className="text-center">HARRIMAN HLL 137</div>
          <div className="text-center">
            <div className="text-center">Jalaa Hoblos</div>
          </div>
          <div className="text-center">08/25/2025 - 12/18/2025</div>
          <div className="text-center">3</div>
          <div className="text-center">Open</div>
          <button className="text-center">Select</button>
        </div>
        <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_3fr_3fr_2fr_2fr_1fr_1fr_2fr] items-center rounded-[10px] border py-1 text-xs">
          <div className="text-center">i</div>
          <div className="text-center">89553</div>
          <div className="text-center">01</div>
          <div className="text-center">LEC</div>
          <div className="text-center">
            <div className="text-center">TuTh</div>
            <div className="text-center">2:00 - 3:20PM</div>
          </div>
          <div className="text-center">HARRIMAN HLL 137</div>
          <div className="text-center">
            <div className="text-center">Jalaa Hoblos</div>
          </div>
          <div className="text-center">08/25/2025 - 12/18/2025</div>
          <div className="text-center">3</div>
          <div className="text-center">Open</div>
          <button className="text-center">Select</button>
        </div>
        <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_3fr_3fr_2fr_2fr_1fr_1fr_2fr] items-center rounded-[10px] border py-1 text-xs">
          <div className="text-center">i</div>
          <div className="text-center">89553</div>
          <div className="text-center">01</div>
          <div className="text-center">LEC</div>
          <div className="text-center">
            <div className="text-center">TuTh</div>
            <div className="text-center">2:00 - 3:20PM</div>
          </div>
          <div className="text-center">HARRIMAN HLL 137</div>
          <div className="text-center">
            <div className="text-center">Jalaa Hoblos</div>
          </div>
          <div className="text-center">08/25/2025 - 12/18/2025</div>
          <div className="text-center">3</div>
          <div className="text-center">Open</div>
          <button className="text-center">Select</button>
        </div>
        <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_3fr_3fr_2fr_2fr_1fr_1fr_2fr] items-center rounded-[10px] border py-1 text-xs">
          <div className="text-center">i</div>
          <div className="text-center">89553</div>
          <div className="text-center">01</div>
          <div className="text-center">LEC</div>
          <div className="text-center">
            <div className="text-center">TuTh</div>
            <div className="text-center">2:00 - 3:20PM</div>
          </div>
          <div className="text-center">HARRIMAN HLL 137</div>
          <div className="text-center">
            <div className="text-center">Jalaa Hoblos</div>
          </div>
          <div className="text-center">08/25/2025 - 12/18/2025</div>
          <div className="text-center">3</div>
          <div className="text-center">Open</div>
          <button className="text-center">Select</button>
        </div>
      </div> */}
    </div>
  );
}
