import Header from "../Header";
import Navbar from "../Navbar";

export default function Layout({ children }) {
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex grow">
        <Navbar />
        {children}
      </div>
    </div>
  );
}
