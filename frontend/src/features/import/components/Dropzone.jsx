import { useDropzone } from "react-dropzone";
import AddFileIcon from "../assets/AddFIleIcon";

// TP: ChatGPT
export default function Dropzone({ setFile }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    onDrop: (acceptedFiles) => setFile(acceptedFiles[0]),
  });

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        {...getRootProps()}
        className={`flex h-[285px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors ${
          isDragActive ? "border-blue-500 bg-blue-50" : "border-black"
        }`}
      >
        <input {...getInputProps()} />
        <AddFileIcon />
        {isDragActive ? (
          <p className="mt-5 text-[14px]">Drop the files here...</p>
        ) : (
          <>
            <p className="mt-5 text-[14px]">Drag and drop files here,</p>
            <p className="text-[14px]">or click to select</p>
          </>
        )}
      </div>
    </div>
  );
}
