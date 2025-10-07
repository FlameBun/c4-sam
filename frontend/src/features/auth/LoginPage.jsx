import { GoogleLogin } from "@react-oauth/google";

function LoginPage() {
  return (
    <div className="flex">
      <div>
        <h1 className="text-7xl font-bold text-[#6B0009]">SAM</h1>
        <h2 className="text-3xl text-[#6B0009]">Student Academic Management</h2>
      </div>
      <div>
        <h2 className="text-center">Sign In</h2>
        <div className="w-70">
          <GoogleLogin />
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
