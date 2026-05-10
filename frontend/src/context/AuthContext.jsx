import { createContext, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser({
          id: decoded.id || decoded.sub || decoded.user_id,
          name: decoded.name || decoded.full_name || decoded.email?.split("@")[0] || "User",
          email: decoded.email,
          role: decoded.role || "member",
        });
      } catch {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  const login = (newToken) => {
    localStorage.setItem("token", newToken);
    try {
      const decoded = jwtDecode(newToken);
      const userData = {
        id: decoded.id || decoded.sub || decoded.user_id,
        name: decoded.name || decoded.full_name || decoded.email?.split("@")[0] || "User",
        email: decoded.email,
        role: decoded.role || "member",
      };
      setUser(userData);
      setToken(newToken);
      return userData.role;
    } catch (err) {
      console.error("Login decode failed:", err);
      return "member";
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ user, token, role: user?.role, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
