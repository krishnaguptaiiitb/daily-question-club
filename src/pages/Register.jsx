import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import logo from "../assets/logo.png";
import { theme } from "../theme";

export default function Register() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const q = query(collection(db, "users"), where("username", "==", username));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) return alert("Username already taken!");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await setDoc(doc(db, "users", user.uid), {
        name,
        username,
        email
      });
      navigate("/dashboard");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: theme.gradients.main,
        padding: "22px",
        fontFamily: "Inter, sans-serif"
      }}
    >
      <div
        style={{
          width: "520px",
          padding: "30px",
          borderRadius: theme.radii.lg,
          background: theme.colors.cardGlass,
          backdropFilter: "blur(10px)",
          border: `1px solid ${theme.colors.glassBorder}`,
          boxShadow: theme.shadows.lift
        }}
      >
        <img
          src={logo}
          alt="SPARK Logo"
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "12px",
            marginBottom: "10px",
            objectFit: "cover"
          }}
        />
        <h1
          style={{
            fontSize: "24px",
            margin: 0,
            color: theme.colors.ashCharcoal,
            fontWeight: 900
          }}
        >
          Join S.P.A.R.K
        </h1>
        <p
          style={{
            marginTop: "6px",
            marginBottom: "18px",
            color: theme.colors.textMuted,
            fontSize: "13px"
          }}
        >
          Interdisciplinary hub for IoT, Robotics & AI — build things that matter.
        </p>

        <form
          onSubmit={handleRegister}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px"
          }}
        >
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid rgba(43,47,50,0.06)",
              background: "#fff",
              color: theme.colors.ashCharcoal
            }}
          />

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid rgba(43,47,50,0.06)",
              background: "#fff",
              color: theme.colors.ashCharcoal
            }}
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid rgba(43,47,50,0.06)",
              background: "#fff",
              color: theme.colors.ashCharcoal
            }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid rgba(43,47,50,0.06)",
              background: "#fff",
              color: theme.colors.ashCharcoal
            }}
          />

          <button
            type="submit"
            style={{
              padding: "12px",
              borderRadius: "10px",
              border: "none",
              background: theme.colors.mutedForest,
              color: "#fff",
              fontWeight: 800,
              cursor: "pointer"
            }}
          >
            Register
          </button>

          <p
            style={{
              marginTop: "10px",
              fontSize: "13px",
              color: theme.colors.textMuted
            }}
          >
            Already have an account?{" "}
            <Link
              to="/"
              style={{
                color: theme.colors.mutedForest,
                fontWeight: 800,
                textDecoration: "none"
              }}
            >
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
