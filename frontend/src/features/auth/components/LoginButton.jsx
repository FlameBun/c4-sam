import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";

function LoginButton() {
  const navigate = useNavigate();

  const login = useGoogleLogin({
    flow: "auth-code",
    ux_mode: "popup",
    redirect_uri: "postmessage",
    onSuccess: async (response) => {
      try {
        console.log(response);
        const res = await axios.post(
          "http://localhost:8000/api/auth/login",
          { authCode: response.code },
          { withCredentials: true },
        );

        console.log("Logged in.", res);
        navigate("/import/user-data");
      } catch (err) {
        console.error("Login failed.", err);
      }
    },
  });

  return (
    <button
      onClick={() => login()}
      className="font-inter flex items-center justify-center gap-3 rounded-md border border-gray-300 bg-white px-8 py-3 font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
    >
      <img
        src="https://developers.google.com/identity/images/g-logo.png"
        alt="Google logo"
        className="h-5 w-5"
      />
      Sign in with Google
    </button>
  );
}

export default LoginButton;
