import Dropzone from "../components/Dropzone";
import ImportIcon from "../assets/IimportIcon";
import ImportTab from "../components/ImportTab";
import { ImportTabContext } from "../contexts/ImportTabContext";
import { MdOutlineCancel } from "react-icons/md";
import { uploadFile } from "../api/uploadFile";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

export default function ImportPage() {
  const [file, setFile] = useState(null);
  const removeFile = () => setFile(null);

  const [activeTab, setActiveTab] = useState("USER DATA");

  const uploadFileMutation = useMutation({
    mutationFn: uploadFile,
    onSuccess: (data) => {
      console.log("Upload successful:", data);
      setFile(null);
    },
    onError: (error) => {
      console.error("Upload error:", error);
    },
  });

  return (
    <ImportTabContext.Provider value={{ activeTab, setActiveTab }}>
      <div className="mr-8 ml-15 flex w-full flex-col">
        <div className="mt-10 mb-6">
          <div className="flex border-b pb-1 text-[12px]">
            <ImportTab>USER DATA</ImportTab>
            <ImportTab>COURSE CATALOG</ImportTab>
            <ImportTab>CLASS SCHEDULE</ImportTab>
            <ImportTab>DEGREE REQUIREMENTS</ImportTab>
            <ImportTab>ACADEMIC CALENDAR</ImportTab>
          </div>
        </div>

        {activeTab === "COURSE CATALOG" && {}}

        {activeTab === "CLASS SCHEDULE" && {}}

        <div className="flex justify-between">
          <div className="w-[60%]">
            <Dropzone setFile={setFile} />
            {file && (
              <div className="mt-4 flex w-full items-center justify-between rounded-xl border p-4">
                <p>{file.name}</p>
                <button onClick={removeFile}>
                  <MdOutlineCancel className="h-5 w-5 cursor-pointer" />
                </button>
              </div>
            )}
            <button
              className="mt-4 flex w-[125px] cursor-pointer items-center justify-center space-x-2 rounded-md bg-[#6b000d] py-1"
              onClick={() => uploadFileMutation.mutate(file)}
              disabled={!file || uploadFileMutation.isLoading}
            >
              <ImportIcon />
              <h3 className="text-[13.5px] text-white">IMPORT</h3>
            </button>
          </div>

          <div className="w-[35%]">
            <h3 className="border-b text-[15px]">IMPORT HISTORY</h3>
          </div>
        </div>
      </div>
    </ImportTabContext.Provider>
  );
}
