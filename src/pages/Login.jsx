import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/logo.png";
import { theme } from "../theme";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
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
          width: "420px",
          padding: "28px",
          borderRadius: theme.radii.lg,
          background: theme.colors.cardGlass,
          backdropFilter: "blur(10px)",
          border: `1px solid ${theme.colors.glassBorder}`,
          boxShadow: theme.shadows.lift,
          textAlign: "center"
        }}
      >
        <img
          src={logo}
          alt="SPARK Logo"
          style={{
            width: "68px",
            height: "68px",
            borderRadius: "14px",
            marginBottom: "12px",
            objectFit: "cover",
            boxShadow: "0 8px 20px rgba(34,40,36,0.06)"
          }}
        />

        <h1
          style={{
            fontSize: "26px",
            margin: 0,
            color: theme.colors.ashCharcoal,
            fontWeight: 900,
            letterSpacing: "-0.02em"
          }}
        >
          S.P.A.R.K
        </h1>

        <p
          style={{
            marginTop: "8px",
            marginBottom: "18px",
            color: theme.colors.textMuted,
            fontSize: "14px"
          }}
        >
          Society for Project Automation, Robotics & Knowledge
        </p>

        <form
          onSubmit={handleLogin}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px"
          }}
        >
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
              color: theme.colors.ashCharcoal,
              outline: "none"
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
              color: theme.colors.ashCharcoal,
              outline: "none"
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
              cursor: "pointer",
              transition: "transform 160ms ease, box-shadow 160ms ease"
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-3px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0px)")}
          >
            Login
          </button>

          <p
            style={{
              marginTop: "10px",
              fontSize: "13px",
              color: theme.colors.textMuted
            }}
          >
            New here?{" "}
            <Link
              to="/register"
              style={{
                color: theme.colors.mutedForest,
                fontWeight: 800,
                textDecoration: "none"
              }}
            >
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
