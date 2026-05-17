import { createContext, useContext, useEffect, useState } from "react";
import {
  loginUser,
  signupUser,
  staffSignupUser,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const buildLoggedInUser = (data) => ({
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    token: data.token,
    department: data.department,
    programme: data.programme,
    year: data.year,
    semester: data.semester,
    phone: data.phone,
    registrationNumber: data.registrationNumber,
  });

  const login = async (email, password) => {
    const data = await loginUser({ email, password });
    const loggedInUser = buildLoggedInUser(data);

    localStorage.setItem("user", JSON.stringify(loggedInUser));
    setUser(loggedInUser);

    return loggedInUser;
  };

  const signup = async (formData) => {
    const data = await signupUser({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      department: formData.department,
      programme: formData.programme,
      year: formData.year,
      semester: formData.semester,
      phone: formData.phone,
      registrationNumber:
        formData.registrationNumber || formData.registration_number,
    });

    const loggedInUser = buildLoggedInUser(data);

    localStorage.setItem("user", JSON.stringify(loggedInUser));
    setUser(loggedInUser);

    return loggedInUser;
  };

  const staffSignup = async (formData) => {
    const data = await staffSignupUser({
      email: formData.email,
      password: formData.password,
      department: formData.department,
    });

    return buildLoggedInUser(data);
  };

  const updateLoggedInUser = (updatedData) => {
    const updatedUser = {
      ...user,
      ...updatedData,
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        staffSignup,
        logout,
        updateLoggedInUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}