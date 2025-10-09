import { useEffect } from "react";
import LoginButton from "../components/LoginButton";

function handleCredentialResponse(res) {
  console.log(res);
}

function LoginPage() {
  useEffect(() => {
    // Wait for the GIS script to load
    if (window.google) {
      console.log(window.location.origin);
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
        ux_mode: "popup",
      });
    }
  }, []);

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-[#6B000d]">
      <div className="w-[25%] rounded-2xl bg-white px-6 py-15 shadow-2xl">
        <div className="mb-2 flex justify-center">
          <h1 className="text-5xl font-bold text-[#6B000d]">SAM</h1>
        </div>
        <div className="flex justify-center">
          <h2 className="mb-2 text-center text-2xl text-[#6B000d]">Student Academic Management</h2>
        </div>
        <div className="mb-10 flex justify-center text-[#4b4b4b]">
          <h2>Sign in to continue</h2>
        </div>
        <div className="flex justify-center">
          <LoginButton onSuccess={handleCredentialResponse} />
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
