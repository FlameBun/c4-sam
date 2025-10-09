import AddFileIcon from "../../../assets/importIcons/AddFIleIcon";
import ImportIcon from "../../../assets/importIcons/IimportIcon";

export default function ImportPage() {
  return (
    <div className="mr-8 ml-15 flex w-full flex-col">
      <div className="mt-10 mb-6">
        <div className="flex border-b pb-1 text-[12px]">
          <button className="hover:bg-[#f0f0f0]">
            <h2 className="px-4.5">USER DATA</h2>
          </button>
          <button className="hover:bg-[#f0f0f0]">
            <h2 className="px-4.5">COURSE CATALOG</h2>
          </button>
          <button className="hover:bg-[#f0f0f0]">
            <h2 className="px-4.5">CLASS SCHEDULE</h2>
          </button>
          <button className="hover:bg-[#f0f0f0]">
            <h2 className="px-4.5">DEGREE REQUIREMENTS</h2>
          </button>
          <button className="hover:bg-[#f0f0f0]">
            <h2 className="px-4.5">ACADEMIC CALENDAR</h2>
          </button>
        </div>
      </div>

      <div className="flex justify-between">
        <div className="w-[60%]">
          <div className="flex h-[285px] flex-col items-center justify-center rounded-xl border border-dashed">
            <AddFileIcon />
            <input type="file" />
          </div>

          <button className="mt-4 flex w-[125px] items-center justify-center space-x-2 rounded-md bg-[#6b000d] py-1">
            <ImportIcon />
            <h3 className="text-[13.5px] text-white">IMPORT</h3>
          </button>
        </div>

        <div className="w-[35%]">
          <h3 className="border-b text-[15px]">IMPORT HISTORY</h3>
        </div>
      </div>
    </div>
  );
}
