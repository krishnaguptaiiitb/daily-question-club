import { Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { collection, onSnapshot, query, orderBy, limit, doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import logo from "../assets/logo.png";
import { theme } from "../theme";

export default function Dashboard() {
  const logout = () => signOut(auth);

  const [username, setUsername] = useState("User");
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    const fetchUsername = async () => {
      if (!auth.currentUser) return;
      const ref = doc(db, "users", auth.currentUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) setUsername(snap.data().username);
    };
    fetchUsername();
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, "notices"),
      orderBy("createdAt", "desc"),
      limit(5)
    );

    const unsub = onSnapshot(q, snap => {
      setNotices(snap.docs.map(d => d.data().notice));
    });

    return () => unsub();
  }, []);

  const menuItems = [
    { label: "Today's Question", path: "/question", desc: "Solve today's challenge" },
    { label: "Admin Panel", path: "/admin", desc: "Manage questions & notices" },
    { label: "Leaderboard", path: "/leaderboard", desc: "See top performers" },
    { label: "Grade Answers", path: "/grade-answers", desc: "Manual grading" }
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme.gradients.main,
        padding: "28px",
        fontFamily: "Poppins, sans-serif"
      }}
    >
      <header
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "18px"
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "14px",
            alignItems: "center"
          }}
        >
          <img
            src={logo}
            alt="logo"
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "12px",
              objectFit: "cover",
              boxShadow: theme.shadows.soft
            }}
          />
          <div>
            <div
              style={{
                fontSize: "20px",
                fontWeight: 900,
                color: theme.colors.ashCharcoal
              }}
            >
              S.P.A.R.K
            </div>
            <div
              style={{
                color: theme.colors.textMuted,
                fontSize: "13px"
              }}
            >
              Hands-on Learning • Collaboration • Innovation
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center"
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: theme.colors.mutedForest,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: 700,
                color: "#fff"
              }}
            >
              {username.charAt(0).toUpperCase()}
            </div>
            <div
              style={{
                fontWeight: 700,
                color: theme.colors.ashCharcoal
              }}
            >
              {username}
            </div>
          </div>

          <button
            onClick={logout}
            style={{
              padding: "8px 14px",
              borderRadius: "10px",
              background: "#fff",
              border: "1px solid rgba(43,47,50,0.06)",
              color: theme.colors.ashCharcoal,
              cursor: "pointer"
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "20px"
        }}
      >
        {notices.length > 0 && (
          <div
            style={{
              width: "100%",
              background: theme.colors.ashCharcoal,
              color: theme.colors.cream,
              padding: "10px",
              borderRadius: "8px",
              fontWeight: 700
            }}
          >
            <marquee>{notices.join("   •   ")}</marquee>
          </div>
        )}

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "18px"
          }}
        >
          {menuItems.map((item, idx) => (
            <Link
              key={idx}
              to={item.path}
              style={{ textDecoration: "none" }}
            >
              <div
                style={{
                  padding: "18px",
                  borderRadius: theme.radii.md,
                  background: "linear-gradient(180deg, rgba(255,255,255,0.6), rgba(255,255,255,0.3))",
                  border: `1px solid rgba(43,47,50,0.04)`,
                  boxShadow: theme.shadows.soft,
                  color: theme.colors.ashCharcoal,
                  transition: "transform 160ms ease, box-shadow 160ms ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = theme.shadows.lift;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0px)";
                  e.currentTarget.style.boxShadow = theme.shadows.soft;
                }}
              >
                <h4 style={{ margin: 0 }}>{item.label}</h4>
                <p style={{ color: theme.colors.textMuted, marginTop: "8px", fontSize: "13px" }}>
                  {item.desc}
                </p>
              </div>
            </Link>
          ))}
        </section>

        <section
          style={{
            padding: "18px",
            borderRadius: theme.radii.lg,
            background: "rgba(255,255,255,0.55)",
            border: `1px solid rgba(43,47,50,0.04)`,
            boxShadow: theme.shadows.soft
          }}
        >
          <h3 style={{ margin: 0, color: theme.colors.ashCharcoal }}>About S.P.A.R.K</h3>
          <p style={{ color: theme.colors.textMuted, marginTop: "8px", maxWidth: "820px" }}>
            We are an interdisciplinary community focused on IoT, VLSI, Robotics, AI/ML and Embedded Systems.
            We run workshops, hackathons and projects that bridge theory with hands-on practice.
          </p>
        </section>
      </main>
    </div>
  );
}
