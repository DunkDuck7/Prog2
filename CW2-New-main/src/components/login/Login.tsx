import "./Login.css";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  function handleSubmit() {
    if (password.length < 8) {
      alert("Password has to be more than 8 characters");
      return;
    }

    axios
      .post("http://localhost:5000/api/login",
        {username, password},
        {headers: { "Content-Type": "application/json" }}
      )
      .then((response) => {
        localStorage.setItem("access token", response.data.access_token);
        localStorage.setItem("refresh token", response.data.refresh_token);
        localStorage.setItem("user id", response.data.user_id);
        navigate("/recipes");
      })
      .catch((error) => {
        alert(error.response?.data?.error || "Login failed");
      });
  }

  return (
    <div className="login-container">
      <h1>Login</h1>
      <p>Username:</p>
      <input
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <p>Password:</p>
      <input type="password" onChange={(e) => setPassword(e.target.value)} />
      <button type="submit" onClick={handleSubmit}>
        Login
      </button>
      <a href="/signup">
        <h6>Not signed up yet?</h6>
      </a>
    </div>
  );
}

export default Login;
