import { useContext } from "react";
import { ImportTabContext } from "../contexts/ImportTabContext";

export default function ImportTab({ children }) {
  const { activeTab, setActiveTab } = useContext(ImportTabContext);

  return (
    <button
      className={`cursor-pointer ${activeTab === children ? "bg-[#e4e4e4]" : "bg-white"}`}
      onClick={() => setActiveTab(children)}
    >
      <h2 className="px-4.5">{children}</h2>
    </button>
  );
}
