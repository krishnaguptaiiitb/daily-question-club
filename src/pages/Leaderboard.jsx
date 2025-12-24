import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { theme } from "../theme";

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [search, setSearch] = useState("");

  const fetchLeaderboard = async () => {
    try {
      const answersSnapshot = await getDocs(collection(db, "answers"));
      const answersData = answersSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      const userStats = {};

      for (const item of answersData) {
        if (!userStats[item.userId]) {
          const userDoc = await getDoc(doc(db, "users", item.userId));
          const username = userDoc.exists() ? userDoc.data().username : "Unknown";

          userStats[item.userId] = {
            username,
            totalScore: 0,
            bestSpeed: 0
          };
        }

        const earnedScore = item.accuracyScore === 1 ? item.totalScore : 0;
        userStats[item.userId].totalScore += earnedScore;
        userStats[item.userId].bestSpeed = Math.max(userStats[item.userId].bestSpeed, item.speedScore || 0);
      }

      const leaderboardArray = Object.entries(userStats).map(([userId, stats]) => ({
        userId,
        username: stats.username,
        totalScore: stats.totalScore,
        speedScore: stats.bestSpeed
      }));

      leaderboardArray.sort((a, b) => {
        if (b.totalScore === a.totalScore) return b.speedScore - a.speedScore;
        return b.totalScore - a.totalScore;
      });

      setLeaderboard(leaderboardArray);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredLeaderboard = leaderboard.filter((item) =>
    (item.username || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      style={{
        padding: "40px 20px",
        fontFamily: "'Poppins', sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: theme.gradients.main,
        minHeight: "100vh"
      }}
    >
      <div style={{ width: "100%", maxWidth: "1100px" }}>
        <h2 style={{ fontSize: "28px", fontWeight: 900, color: theme.colors.ashCharcoal, marginBottom: "18px" }}>
          Leaderboard 🏆
        </h2>

        <div style={{ display: "flex", gap: "12px", marginBottom: "18px", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Search by username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "10px",
              fontSize: "14px",
              borderRadius: "10px",
              border: "1px solid rgba(43,47,50,0.06)",
              width: "300px",
              background: "#fff",
              color: theme.colors.ashCharcoal
            }}
          />

          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                background: "linear-gradient(90deg,#4A5F3F,#C89B68)",
                color: "#fff",
                border: "none",
                fontWeight: 800,
                cursor: "pointer"
              }}
            >
              Export CSV
            </button>
          </div>
        </div>

        <div style={{ borderRadius: "12px", overflow: "hidden", background: "#fff", boxShadow: theme.shadows.soft }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ background: "#F7F6F3" }}>
              <tr>
                <th style={{ padding: "12px", textAlign: "left", fontWeight: 800 }}>Rank</th>
                <th style={{ padding: "12px", textAlign: "left", fontWeight: 800 }}>Username</th>
                <th style={{ padding: "12px", textAlign: "left", fontWeight: 800 }}>Total Score</th>
                <th style={{ padding: "12px", textAlign: "left", fontWeight: 800 }}>Speed</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeaderboard.map((item, idx) => (
                <tr key={item.userId} style={idx % 2 === 0 ? { background: "#fff" } : { background: "#F7F6F3" }}>
                  <td style={{ padding: "12px", color: theme.colors.ashCharcoal, fontWeight: idx < 3 ? 900 : 700 }}>
                    {idx < 3 ? (idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉") : idx + 1}
                  </td>
                  <td style={{ padding: "12px", color: theme.colors.ashCharcoal }}>{item.username}</td>
                  <td style={{ padding: "12px", color: theme.colors.ashCharcoal }}>{(item.totalScore || 0).toFixed(2)}</td>
                  <td style={{ padding: "12px", color: theme.colors.ashCharcoal }}>{((item.speedScore || 0) * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
