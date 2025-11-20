import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
// 1. IMPORT THE LOGO FILE
import logo from "./logo.png"; // Assuming logo.png is in the same directory as Login.jsx

function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // NOTE: Ensure your server is running on http://localhost:5000
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        alert("Login successful!");
        navigate("/home");
      } else {
        alert(data.message || "Login failed"); // Use data.message if available
      }
    } catch (err) {
      alert("Account not found, please try again.");
    }
  };

  // Handle signup/register
  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      // NOTE: The backend may return JSON even if successful, so check data type if needed.
      const msg = await res.text();
      if (res.ok) {
        alert("Registration successful! You can now log in.");
        setIsLogin(true); // Switch to login mode
      } else {
        alert(msg);
      }
    } catch (err) {
      alert("Registration failed");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "40px auto", textAlign: "center" }}>
      
      {/* 2. ADD THE LOGO IMAGE */}
      <img 
        src={logo} 
        alt="MindConnect Logo" 
        style={{ width: "100px", height: "auto", marginBottom: "20px" }} 
      />
      
      <h2 >{isLogin ? "Login" : "Sign Up"} to MindConnect</h2>
      <form onSubmit={isLogin ? handleLogin : handleSignup}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          style={{ display: "block", marginBottom: 10, width: "100%", padding: "10px" }}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ display: "block", marginBottom: 10, width: "100%", padding: "10px" }}
          required
        />
        <button type="submit" style={{ width: "100%", padding: "10px", backgroundColor: "#4CAF50", color: "white", border: "none", cursor: "pointer" }}>
          {isLogin ? "Login" : "Sign Up"}
        </button>
      </form>
      <div style={{ marginTop: 10 }}>
        {isLogin ? (
          <>
            Don't have an account?{" "}
            <span
              style={{ color: "#2196F3", cursor: "pointer", fontWeight: "bold" }}
              onClick={() => setIsLogin(false)}
            >
              Sign Up
            </span>
          </>
        ) : (
          <>
            Already a user?{" "}
            <span
              style={{ color: "#2196F3", cursor: "pointer", fontWeight: "bold" }}
              onClick={() => setIsLogin(true)}
            >
              Login
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export default Login;