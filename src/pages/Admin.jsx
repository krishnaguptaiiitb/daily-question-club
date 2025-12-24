import { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  Timestamp,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  getDocs,
  deleteDoc
} from "firebase/firestore";
import { theme } from "../theme";

const DEFAULT_ADMIN = { adminId: "admin", password: "Admin1234" };

export default function Admin() {
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");

  const [questions, setQuestions] = useState(
    Array.from({ length: 5 }, () => ({
      questionType: "written",
      question: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      points: 10,
      collapsed: false
    }))
  );

  const [releaseTime, setReleaseTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [notice, setNotice] = useState("");

  // CLEANUP OLD DAILY QUESTIONS (> 60 days)
  useEffect(() => {
    const deleteOld = async () => {
      try {
        const cutoff = Date.now() - 60 * 24 * 60 * 60 * 1000;
        const snap = await getDocs(collection(db, "dailyQuestions"));
        snap.forEach(async d => {
          const createdAt = d.data().date?.toMillis?.();
          if (createdAt && createdAt < cutoff) await deleteDoc(d.ref);
        });
      } catch {}
    };
    deleteOld();
  }, []);

  // FETCH ADMIN CREDENTIALS
  const fetchAdminCredentials = async () => {
    const docRef = doc(db, "adminSettings", "credentials");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) return docSnap.data();
    await setDoc(docRef, DEFAULT_ADMIN);
    return DEFAULT_ADMIN;
  };

  // LOGIN HANDLER
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    const creds = await fetchAdminCredentials();
    if (adminId === creds.adminId && password === creds.password) {
      setAdminLoggedIn(true);
      setAdminId("");
      setPassword("");
    } else alert("Invalid admin credentials!");
  };

  // UPDATE ADMIN CREDS
  const handleUpdateAdmin = async () => {
    if (!adminId || !password) return alert("Enter Admin ID & Password");
    await setDoc(doc(db, "adminSettings", "credentials"), { adminId, password });
    alert("Admin credentials updated!");
    setAdminId("");
    setPassword("");
  };

  // MULTI LINE INLINE STYLE EDITS
  const handleChange = (i, field, value) => {
    const updated = [...questions];
    updated[i][field] = field === "points" ? Number(value) : value;
    setQuestions(updated);
  };

  const toggleCollapse = (i) => {
    setQuestions(prev =>
      prev.map((q, idx) =>
        idx === i ? { ...q, collapsed: !q.collapsed } : q
      )
    );
  };

  const handleOptionChange = (qIndex, optIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  // UPLOAD QUESTIONS
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!releaseTime || !endTime) return alert("Set release & end time!");

    try {
      const rel = new Date(releaseTime);
      const end = new Date(endTime);

      for (const q of questions) {
        if (!q.question.trim()) continue;

        await addDoc(collection(db, "dailyQuestions"), {
          questionType: q.questionType,
          question: q.question,
          options: q.questionType === "mcq" ? q.options : [],
          correctAnswer: q.correctAnswer,
          points: q.points || 10,
          releaseTime: rel,
          endTime: end,
          date: Timestamp.now()
        });
      }

      alert("Questions Uploaded Successfully!");

      setQuestions(
        Array.from({ length: 5 }, () => ({
          questionType: "written",
          question: "",
          options: ["", "", "", ""],
          correctAnswer: "",
          points: 10,
          collapsed: false
        }))
      );

      setReleaseTime("");
      setEndTime("");
    } catch (err) {
      alert(err.message);
    }
  };

  // ADD NOTICE
  const handleAddNotice = async () => {
    if (!notice.trim()) return alert("Enter notice text");

    try {
      await addDoc(collection(db, "notices"), {
        notice,
        createdAt: serverTimestamp()
      });

      alert("Notice added!");
      setNotice("");
    } catch (err) {
      alert(err.message);
    }
  };

  // ⭐ SAFE CLEANUP FUNCTION — DELETE ANSWERS WITH NON-EXISTING USERS
  const deleteOrphanAnswers = async () => {
    try {
      const ansSnap = await getDocs(collection(db, "answers"));

      for (const docSnap of ansSnap.docs) {
        const ans = docSnap.data();
        const userRef = doc(db, "users", ans.userId);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          await deleteDoc(doc(db, "answers", docSnap.id));
          console.log("Deleted orphan answer:", docSnap.id);
        }
      }

      alert("Cleanup complete — removed all unknown users' answers.");
    } catch (err) {
      console.error(err);
      alert("Error cleaning answers.");
    }
  };

  // ========================= LOGIN UI =========================
  if (!adminLoggedIn) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
          background: theme.gradients.main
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
            boxShadow: theme.shadows.lift
          }}
        >
          <h2
            style={{
              fontSize: "20px",
              margin: 0,
              color: theme.colors.ashCharcoal,
              fontWeight: 900
            }}
          >
            Admin Login 🔒
          </h2>

          <form
            onSubmit={handleAdminLogin}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              marginTop: "12px"
            }}
          >
            <input
              type="text"
              placeholder="Admin ID"
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              style={{
                padding: "12px",
                borderRadius: "10px",
                border: "1px solid rgba(43,47,50,0.06)",
                background: "#fff",
                color: theme.colors.ashCharcoal
              }}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: "12px",
                borderRadius: "10px",
                border: "1px solid rgba(43,47,50,0.06)",
                background: "#fff",
                color: theme.colors.ashCharcoal
              }}
              required
            />

            <button
              type="submit"
              style={{
                padding: "12px",
                borderRadius: "10px",
                border: "none",
                background: theme.colors.mutedForest,
                color: "#fff",
                fontWeight: 900,
                cursor: "pointer"
              }}
            >
              Login
            </button>

            <p
              style={{
                fontSize: "12px",
                marginTop: "8px",
                color: theme.colors.textMuted
              }}
            >
              Default: admin / Admin1234
            </p>
          </form>
        </div>
      </div>
    );
  }

  // ========================= ADMIN PANEL =========================

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "28px",
        background: theme.gradients.main,
        fontFamily: "'Poppins', sans-serif"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto"
        }}
      >
        <div
          style={{
            padding: "22px",
            borderRadius: theme.radii.lg,
            background: theme.colors.cardGlass,
            border: `1px solid ${theme.colors.glassBorder}`,
            boxShadow: theme.shadows.soft
          }}
        >
          <h2
            style={{
              fontSize: "22px",
              color: theme.colors.ashCharcoal,
              margin: 0,
              fontWeight: 900
            }}
          >
            Admin Panel
          </h2>

          {/* ---------- UPDATE ADMIN CREDS ---------- */}
          <div
            style={{
              marginTop: "14px",
              display: "flex",
              gap: "12px",
              alignItems: "center"
            }}
          >
            <input
              type="text"
              placeholder="New Admin ID"
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              style={{
                padding: "10px",
                borderRadius: "10px",
                border: "1px solid rgba(43,47,50,0.06)",
                background: "#fff",
                color: theme.colors.ashCharcoal,
                flex: 1
              }}
            />

            <input
              type="password"
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: "10px",
                borderRadius: "10px",
                border: "1px solid rgba(43,47,50,0.06)",
                background: "#fff",
                color: theme.colors.ashCharcoal,
                width: "220px"
              }}
            />

            <button
              onClick={handleUpdateAdmin}
              style={{
                padding: "10px 14px",
                borderRadius: "10px",
                border: "none",
                background: theme.colors.mutedForest,
                color: "#fff",
                fontWeight: 900,
                cursor: "pointer"
              }}
            >
              Update
            </button>
          </div>

          <hr
            style={{
              margin: "18px 0",
              border: "none",
              height: "1px",
              background: "rgba(43,47,50,0.04)"
            }}
          />

          <h3
            style={{
              margin: 0,
              color: theme.colors.ashCharcoal
            }}
          >
            Upload Daily Contest Questions
          </h3>

          {/* ---------- QUESTION UPLOAD ---------- */}
          <form
            onSubmit={handleUpload}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              marginTop: "12px"
            }}
          >
            {questions.map((q, i) => (
              <div
                key={i}
                style={{
                  padding: "12px",
                  borderRadius: theme.radii.md,
                  background: "#fff",
                  border: "1px solid rgba(43,47,50,0.04)"
                }}
              >
                {/* HEADER + COLLAPSE */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "8px"
                  }}
                >
                  <strong style={{ color: theme.colors.ashCharcoal }}>
                    Question {i + 1}
                  </strong>

                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCollapse(i)}
                      style={{
                        padding: "6px 8px",
                        borderRadius: "8px",
                        border: "1px solid rgba(43,47,50,0.06)",
                        background: "#fff",
                        cursor: "pointer"
                      }}
                    >
                      {q.collapsed ? "Expand" : "Collapse"}
                    </button>

                    <select
                      value={q.questionType}
                      onChange={(e) =>
                        handleChange(i, "questionType", e.target.value)
                      }
                      style={{
                        padding: "8px",
                        borderRadius: "8px",
                        border: "1px solid rgba(43,47,50,0.06)",
                        background: "#fff"
                      }}
                    >
                      <option value="written">Written</option>
                      <option value="mcq">MCQ</option>
                    </select>
                  </div>
                </div>

                {/* COLLAPSIBLE BODY */}
                {!q.collapsed && (
                  <>
                    <textarea
                      placeholder="Enter question..."
                      value={q.question}
                      onChange={(e) =>
                        handleChange(i, "question", e.target.value)
                      }
                      rows={2}
                      style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "8px",
                        border: "1px solid rgba(43,47,50,0.06)",
                        background: "#fff",
                        color: theme.colors.ashCharcoal,
                        marginBottom: "8px"
                      }}
                      required
                    />

                    {q.questionType === "mcq" &&
                      q.options.map((opt, j) => (
                        <input
                          key={j}
                          type="text"
                          placeholder={`Option ${j + 1}`}
                          value={opt}
                          onChange={(e) =>
                            handleOptionChange(i, j, e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: "8px",
                            border: "1px solid rgba(43,47,50,0.06)",
                            background: "#fff",
                            color: theme.colors.ashCharcoal,
                            marginBottom: "8px"
                          }}
                        />
                      ))}

                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "center"
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Correct Answer"
                        value={q.correctAnswer}
                        onChange={(e) =>
                          handleChange(i, "correctAnswer", e.target.value)
                        }
                        style={{
                          flex: 1,
                          padding: "10px",
                          borderRadius: "8px",
                          border: "1px solid rgba(43,47,50,0.06)",
                          background: "#fff",
                          color: theme.colors.ashCharcoal
                        }}
                        required
                      />

                      <input
                        type="number"
                        placeholder="Points"
                        value={q.points}
                        onChange={(e) =>
                          handleChange(i, "points", e.target.value)
                        }
                        style={{
                          width: "120px",
                          padding: "10px",
                          borderRadius: "8px",
                          border: "1px solid rgba(43,47,50,0.06)",
                          background: "#fff",
                          color: theme.colors.ashCharcoal
                        }}
                        required
                      />
                    </div>
                  </>
                )}
              </div>
            ))}

            {/* TIME PICKERS */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                alignItems: "center"
              }}
            >
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    fontSize: "13px",
                    color: theme.colors.textMuted
                  }}
                >
                  Release Time
                </label>
                <input
                  type="datetime-local"
                  value={releaseTime}
                  onChange={(e) => setReleaseTime(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid rgba(43,47,50,0.06)",
                    background: "#fff",
                    color: theme.colors.ashCharcoal,
                    marginTop: "6px"
                  }}
                  required
                />
              </div>

              <div style={{ flex: 1 }}>
                <label
                  style={{
                    fontSize: "13px",
                    color: theme.colors.textMuted
                  }}
                >
                  End Time
                </label>
                <input
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid rgba(43,47,50,0.06)",
                    background: "#fff",
                    color: theme.colors.ashCharcoal,
                    marginTop: "6px"
                  }}
                  required
                />
              </div>

              <div>
                <button
                  type="submit"
                  style={{
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "none",
                    background: theme.colors.mutedForest,
                    color: "#fff",
                    fontWeight: 900,
                    cursor: "pointer"
                  }}
                >
                  Upload
                </button>
              </div>
            </div>
          </form>

          {/* NOTICE PANEL */}
          <div style={{ marginTop: "16px" }}>
            <h4
              style={{
                margin: 0,
                color: theme.colors.ashCharcoal
              }}
            >
              Add Notice 📢
            </h4>

            <div
              style={{
                marginTop: "8px",
                display: "flex",
                gap: "10px"
              }}
            >
              <textarea
                placeholder="Enter notice..."
                value={notice}
                onChange={(e) => setNotice(e.target.value)}
                rows={2}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(43,47,50,0.06)",
                  background: "#fff",
                  color: theme.colors.ashCharcoal
                }}
              />

              <button
                onClick={handleAddNotice}
                style={{
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "none",
                  background: theme.colors.mutedForest,
                  color: "#fff",
                  fontWeight: 900,
                  cursor: "pointer"
                }}
              >
                Add Notice
              </button>
            </div>
          </div>

          {/* CLEANUP BUTTON */}
          <div style={{ marginTop: "18px" }}>
            <button
              onClick={deleteOrphanAnswers}
              style={{
                padding: "12px 16px",
                borderRadius: "10px",
                border: "none",
                background: theme.colors.softCopper,
                color: "#fff",
                fontWeight: 900,
                cursor: "pointer",
                boxShadow: theme.shadows.soft
              }}
            >
              Clean Unknown Users
            </button>
          </div>
        </div>

        {/* FLOATING PUBLISH BUTTON */}
        <div
          style={{
            position: "fixed",
            right: "20px",
            bottom: "20px"
          }}
        >
          <button
            style={{
              padding: "12px 16px",
              borderRadius: "14px",
              background: theme.colors.champagneGlow,
              border: "none",
              boxShadow: theme.shadows.lift,
              cursor: "pointer",
              fontWeight: 900
            }}
          >
            Publish Now
          </button>
        </div>
      </div>
    </div>
  );
}
