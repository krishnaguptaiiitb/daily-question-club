import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs, doc, updateDoc, getDoc, setDoc } from "firebase/firestore";
import { theme } from "../theme";

const DEFAULT_ADMIN = { adminId: "admin", password: "Admin1234" };

export default function GradeAnswers() {
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");

  const [answers, setAnswers] = useState([]);

  const fetchAdminCredentials = async () => {
    const ref = doc(db, "adminSettings", "credentials");
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data();
    await setDoc(ref, DEFAULT_ADMIN);
    return DEFAULT_ADMIN;
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    const creds = await fetchAdminCredentials();
    if (adminId === creds.adminId && password === creds.password) {
      setAdminLoggedIn(true);
      setAdminId("");
      setPassword("");
    } else alert("Invalid admin credentials!");
  };

  const handleUpdateAdmin = async () => {
    if (!adminId || !password) return alert("Please enter Admin ID and password");
    const ref = doc(db, "adminSettings", "credentials");
    await setDoc(ref, { adminId, password });
    alert("Admin credentials updated successfully!");
    setAdminId("");
    setPassword("");
  };

  useEffect(() => {
    if (!adminLoggedIn) return;
    const fetchAnswers = async () => {
      const snapshot = await getDocs(collection(db, "answers"));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAnswers(data);
    };
    fetchAnswers();
  }, [adminLoggedIn]);

  const handlePointsChange = async (id, points) => {
    await updateDoc(doc(db, "answers", id), { points: Number(points) });
    setAnswers(prev => prev.map(a => (a.id === id ? { ...a, points: Number(points) } : a)));
  };

  if (!adminLoggedIn) {
    return (
      <div style={{ minHeight: "100vh", padding: "20px", display: "flex", alignItems: "center", justifyContent: "center", background: theme.gradients.main }}>
        <div style={{ width: "480px", padding: "28px", borderRadius: theme.radii.lg, background: theme.colors.cardGlass, border: `1px solid ${theme.colors.glassBorder}`, boxShadow: theme.shadows.lift }}>
          <h2 style={{ margin: 0, color: theme.colors.ashCharcoal, fontWeight: 900 }}>Admin Login 🔒</h2>

          <form onSubmit={handleAdminLogin} style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" }}>
            <input type="text" placeholder="Admin ID" value={adminId} onChange={(e) => setAdminId(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid rgba(43,47,50,0.06)", background: "#fff", color: theme.colors.ashCharcoal }} autoComplete="off" required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid rgba(43,47,50,0.06)", background: "#fff", color: theme.colors.ashCharcoal }} required autoComplete="off" />
            <button type="submit" style={{ padding: "10px 14px", borderRadius: "8px", background: theme.colors.mutedForest, color: "#fff", border: "none", fontWeight: 900, cursor: "pointer" }}>Login</button>

            <p style={{ fontSize: "12px", marginTop: "8px", color: theme.colors.textMuted }}>Default: admin / Admin1234</p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", padding: "40px", fontFamily: "'Poppins', sans-serif", background: theme.gradients.main }}>
      <div style={{ width: "100%", maxWidth: "1100px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "22px", fontWeight: 900, color: theme.colors.ashCharcoal, marginBottom: "14px" }}>Grade Submitted Answers</h2>

        <div style={{ marginBottom: "20px", padding: "12px", borderRadius: theme.radii.md, background: "#fff", border: "1px solid rgba(43,47,50,0.04)", boxShadow: theme.shadows.soft }}>
          <h4 style={{ margin: 0, color: theme.colors.ashCharcoal }}>Change Admin ID & Password</h4>
          <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
            <input type="text" placeholder="Admin ID" value={adminId} onChange={(e) => setAdminId(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid rgba(43,47,50,0.06)", background: "#fff", color: theme.colors.ashCharcoal }} autoComplete="off" />
            <input type="password" placeholder="New Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid rgba(43,47,50,0.06)", background: "#fff", color: theme.colors.ashCharcoal }} />
            <button type="button" onClick={handleUpdateAdmin} style={{ padding: "10px 14px", borderRadius: "8px", background: theme.colors.mutedForest, color: "#fff", border: "none", fontWeight: 900, cursor: "pointer" }}>Update Admin Credentials</button>
          </div>
        </div>

        {answers.length === 0 ? (
          <p style={{ color: theme.colors.textMuted }}>No answers submitted yet.</p>
        ) : (
          <div style={{ width: "100%", maxWidth: "1000px", borderRadius: "12px", overflow: "hidden", boxShadow: theme.shadows.soft, background: "#fff" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead style={{ background: "#F7F6F3" }}>
                <tr>
                  <th style={{ padding: "12px", textAlign: "left", fontWeight: 900 }}>User ID</th>
                  <th style={{ padding: "12px", textAlign: "left", fontWeight: 900 }}>Answer</th>
                  <th style={{ padding: "12px", textAlign: "left", fontWeight: 900 }}>Points</th>
                </tr>
              </thead>
              <tbody>
                {answers.map((a, idx) => (
                  <tr key={a.id} style={idx % 2 === 0 ? { background: "#fff" } : { background: "#F7F6F3" }}>
                    <td style={{ padding: "12px", color: theme.colors.ashCharcoal }}>{a.userId}</td>
                    <td style={{ padding: "12px", color: theme.colors.ashCharcoal }}>{a.answer}</td>
                    <td style={{ padding: "12px" }}>
                      <input type="number" value={a.points || 0} onChange={(e) => handlePointsChange(a.id, e.target.value)} style={{ padding: "8px", borderRadius: "8px", border: "1px solid rgba(43,47,50,0.06)", width: "100px" }} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
