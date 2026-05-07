import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, signupUser } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
const [user, setUser] = useState(null);

useEffect(() => {
const savedUser = localStorage.getItem("user");

if (savedUser) {  
  setUser(JSON.parse(savedUser));  
}

}, []);

const login = async (email, password) => {
const data = await loginUser({ email, password });

const loggedInUser = {  
  id: data.id,  
  name: data.name,  
  email: data.email,  
  role: data.role,  
  token: data.token,  
  programme: data.programme,  
  year: data.year,  
  department: data.department,  
};  

localStorage.setItem("user", JSON.stringify(loggedInUser));  
setUser(loggedInUser);  

return loggedInUser;

};

const signup = async (formData) => {
const data = await signupUser(formData);

const loggedInUser = {  
  id: data.id,  
  name: data.name,  
  email: data.email,  
  role: data.role,  
  token: data.token,  
  programme: data.programme,  
  year: data.year,  
  department: data.department,  
};  

localStorage.setItem("user", JSON.stringify(loggedInUser));  
setUser(loggedInUser);  

return loggedInUser;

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
value={{ user, login, signup, logout, updateLoggedInUser }}
>
{children}
</AuthContext.Provider>
);
}

export function useAuth() {
return useContext(AuthContext);
} 