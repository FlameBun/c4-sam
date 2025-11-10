export default function Dropping({ selectType }) {
  return (
    <div className="mt-3">
      <div className="rounded-full bg-[#6B000d] text-[14px] p-1 pl-2 mb-2 text-white">
        <p className="ml-2">Drop a {selectType === 3 ? "major" : "minor"}</p>
      </div>
    </div>
  );
}
