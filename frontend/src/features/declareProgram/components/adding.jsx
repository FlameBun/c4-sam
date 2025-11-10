export default function Adding({ selectType, programs, selectedProgram, setSelectedProgram }) {
  return (
    <>
      <div className="rounded-full bg-[#6B000d] text-[14px] p-1 pl-2 mb-2 text-white">
        <p className="ml-2">Add a {selectType === 1 ? "major" : "minor"}</p>
      </div>

      <div className="ml-4">
        <select
          className="mt-1 p-1 block w-[20%] rounded-xl bg-gray-200 text-[14px]"
          value={selectedProgram || ""}
          onChange={(e) => setSelectedProgram(e.target.value)}
        >
          <option value="">Choose a program</option>
          {programs.map((program) => (
            <option key={program.name} value={program.name}>
              {program.name}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
