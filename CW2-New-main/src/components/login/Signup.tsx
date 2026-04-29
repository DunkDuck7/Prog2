import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router";

function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [pwdConfirmation, setPwdConfirmation] = useState("");

  const navigate = useNavigate();

  function handleSubmit() {
    if (password !== pwdConfirmation) {
      alert("Confirmation is not the same as the password");
      return;
    }

    if (password.length < 8) {
      alert("Password has to be more than 8 characters");
      return;
    }

    axios
      .post(
        "http://localhost:5000/api/register",
        { username, password },
        { headers: { "Content-Type": "application/json" } },
      )
      .then((response) => {
        localStorage.setItem("user id", response.data.user_id);
        return axios.post(
          "http://localhost:5000/api/login",
          { username, password },
          { headers: { "Content-Type": "application/json" } },
        );
      }
        )
      .then((response) => {
        localStorage.setItem("access_token", response.data.access_token);
        localStorage.setItem("refresh_token", response.data.refresh_token);
        navigate("/startup");
      })
      .catch((error) => {
        alert(error.response?.data?.error || "Signup failed");
      });
  }

  return (
    <div className="login-container">
      <h1>Sign up</h1>
      <p>Username:</p>
      <input
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <p>Password:</p>
      <input type="password" onChange={(e) => setPassword(e.target.value)} />
      <p>Confirm password:</p>
      <input
        type="password"
        onChange={(e) => setPwdConfirmation(e.target.value)}
      />
      <button type="submit" onClick={handleSubmit}>
        Sign up
      </button>
    </div>
  );
}

export default Signup;
