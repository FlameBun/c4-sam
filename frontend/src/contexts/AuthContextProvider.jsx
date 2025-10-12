import { useQuery } from "@tanstack/react-query";
import api from "../api/axios";
import { AuthContext } from "./AuthContext";

export default function AuthContextProvider({ children }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      const res = await api.get("/api/auth/verify");
      return res.data;
    },
  });

  return (
    <AuthContext.Provider value={{ data, isLoading, isError, error }}>
      {children}
    </AuthContext.Provider>
  );
}
