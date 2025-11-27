import Select from "react-select";

export default function PlannedProgramsHeader({ plannedMajors, plannedMinors }) {
  return (
    <div className="mr-3 grid grid-cols-2 items-start gap-5 text-sm">
      <div>
        <div className="font-bold">Planned Majors</div>
        <ProgramList type="major" programs={plannedMajors} />
      </div>
      <div>
        <div className="font-bold">Planned Minors</div>
        <ProgramList type="minor" programs={plannedMinors} />
      </div>
    </div>
  );
}

/**
 * @param {{
 *  type: "major" | "minor";
 *  programs: [*];
 * }} props
 */
function ProgramList({ type, programs }) {
  return (
    <Select
      options={
        type === "major"
          ? programs.map((major) => ({
              label: major.label,
              value: {
                code: major.code,
                degree: major.degree,
              },
            }))
          : programs.map((minor) => ({
              label: minor.label,
              value: {
                code: minor.code,
              },
            }))
      }
      value={
        type === "major"
          ? programs.map((major) => ({
              label: major.label,
              value: {
                code: major.code,
                degree: major.degree,
              },
            }))
          : programs.map((minor) => ({
              label: minor.label,
              value: {
                code: minor.code,
              },
            }))
      }
      isSearchable={false}
      menuIsOpen={false}
      styles={{
        control: (base) => ({
          ...base,
          pointerEvents: "none",
          borderColor: "#000000",
          boxShadow: "none",
          "&:hover": {
            borderColor: "#000000",
          },
        }),
        clearIndicator: (base) => ({
          ...base,
          display: "none",
        }),
        multiValue: (base) => ({
          ...base,
          paddingRight: 0,
          borderRadius: "3px",
        }),
        multiValueLabel: (base) => ({
          ...base,
          paddingLeft: 8,
          paddingRight: 8,
        }),
        multiValueRemove: () => ({
          display: "none",
          width: 0,
          padding: 0,
          margin: 0,
        }),
      }}
      components={{
        IndicatorSeparator: () => null,
        DropdownIndicator: () => null,
        ClearIndicator: () => null,
        MultiValueRemove: () => null,
      }}
      isMulti
      placeholder="N/A"
    />
  );
}
