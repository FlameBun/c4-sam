import { useNavigate } from "react-router-dom";

export default function ImportTab({ children, route, activeTab }) {
  const navigate = useNavigate();

  return (
    <button
      className={`cursor-pointer rounded-t-lg p-[4px] ${activeTab === children ? "bg-[#e4e4e4]" : "bg-white"}`}
      onClick={() => navigate(`/import/${route}`)}
    >
      <h2 className="px-4.5">{children}</h2>
    </button>
  );
}
