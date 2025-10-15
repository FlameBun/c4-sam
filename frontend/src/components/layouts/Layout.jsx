import Header from "../Header";
import Navbar from "../Navbar";
import { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import RegistrarSection from "../navbarSections/RegistrarSection";

export default function Layout({ children }) {
  const { authUser } = useContext(AuthContext);

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex grow">
        <Navbar>{authUser.role === "registrar" && <RegistrarSection />}</Navbar>
        {children}
      </div>
    </div>
  );
}
