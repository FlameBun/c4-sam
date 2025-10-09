import { BrowserRouter } from "react-router-dom";

import LoginPage from "./features/auth/pages/LoginPage";
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Import from "./features/import/pages/ImportPage";
import AppRoutes from "./AppRoutes";

function App() {
  return (
    <BrowserRouter>
      {/* <LoginPage /> */}
      {/* <Header />
      <div className="flex">
        <Navbar />
      </div> */}
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
