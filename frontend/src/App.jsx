import { BrowserRouter } from "react-router-dom";

import LoginPage from "./features/auth/loginPage";
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Import from "./features/import/ImportPage";

function App() {
  return (
    <>
      {/* <LoginPage /> */}
      <Header />
      <div className="flex">
        <Navbar />
        <Import />
      </div>
    </>
  );
}

export default App;
