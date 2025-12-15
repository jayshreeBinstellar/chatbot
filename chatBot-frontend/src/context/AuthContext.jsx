
import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { getProfile } from "../services/auth";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);

  const isAuthenticated = useMemo(() => !!token, [token]);

  const fetchProfile = async () => {
    if (token) {
      try {
        const response = await getProfile();

        if (response.success) {
          setUser(response.data);
        } else if (response.user) {
          setUser(response.user);

        } else if (response.data && response.data.user) {
          setUser(response.data.user);

        } else {
          console.log("Response not successful, full response:", response);
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        console.error("Error details:", error);
      }
    } else {
      console.log("No token available for profile fetch");
    }
  };

  const login = (authToken) => {
    localStorage.setItem("token", authToken);
    setToken(authToken);
    fetchProfile();
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      fetchProfile();
    }
  }, []);

  return (
    <AuthContext.Provider value={{ token, isAuthenticated, user, login, logout, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
