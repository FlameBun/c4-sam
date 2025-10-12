import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";

function Header() {
  const { authUser } = useContext(AuthContext);
  const { name, email, sbuId } = authUser;

  return (
    <div className="flex justify-between border-b border-black/20 py-3 pr-5 pl-6 text-[#6B000d] shadow-[0_2px_3px_rgba(0,0,0,0.3)]">
      <h1 className="text-[30px] font-bold">SAM</h1>
      <div className="text-right leading-4">
        <p className="text-[13.5px] font-semibold">{`${name.first} ${name.last}`}</p>
        <p className="text-[12px]">{email}</p>
        <p className="text-[12px]">{sbuId}</p>
      </div>
    </div>
  );
}

export default Header;
