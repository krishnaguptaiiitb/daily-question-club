import { useEffect, useState, useRef } from "react";
import { db, auth } from "../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  getDocs,
  where,
  addDoc,
  doc,
  getDoc
} from "firebase/firestore";
import { theme } from "../theme";

export default function Question() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submittedAnswers, setSubmittedAnswers] = useState({});
  const [countdown, setCountdown] = useState(null);
  const [status, setStatus] = useState("loading");
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const cardRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, "dailyQuestions"), orderBy("releaseTime", "asc"));

    const unsub = onSnapshot(q, async snapshot => {
      const all = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));

      const now = new Date();

      if (!all.length) {
        setStatus("waiting");
        return;
      }

      const live = all.filter(
        (ques) => now >= ques.releaseTime.toDate() && now <= ques.endTime.toDate()
      );

      if (live.length > 0) {
        setStatus("live");
        setQuestions(live);
        setCurrentIndex(0);
        startCountdown(live[0].endTime.toDate());
        fetchSubmittedAnswers(live);
        return;
      }

      const upcoming = all.filter((ques) => ques.releaseTime.toDate() > now);

      if (upcoming.length > 0) {
        setStatus("upcoming");
        startCountdown(upcoming[0].releaseTime.toDate());
        return;
      }

      setStatus("waiting");
    });

    return () => unsub();
  }, []);

  const startCountdown = (end) => {
    setCountdown(Math.max(0, Math.floor((end - new Date()) / 1000)));
    const interval = setInterval(() => {
      const diff = Math.max(0, Math.floor((end - new Date()) / 1000));
      setCountdown(diff);
      if (diff <= 0) clearInterval(interval);
    }, 500);
  };

  const fetchSubmittedAnswers = async (liveQuestions) => {
    if (!auth.currentUser) return;

    const submitted = {};

    for (const q of liveQuestions) {
      const ref = query(
        collection(db, "answers"),
        where("questionId", "==", q.id),
        where("userId", "==", auth.currentUser.uid)
      );

      const snap = await getDocs(ref);
      snap.forEach(d => {
        const data = d.data();
        submitted[q.id] = {
          userAnswer: data.answer,
          correctAnswer: q.correctAnswer,
          accuracyScore: data.accuracyScore
        };
      });
    }

    setSubmittedAnswers(submitted);
  };

  useEffect(() => {
    const fetchLiveLeaderboard = async () => {
      if (!questions.length) return;

      try {
        const ids = questions.map(q => q.id);

        const snap = await getDocs(collection(db, "answers"));
        const filtered = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(a => ids.includes(a.questionId));

        const stats = {};

        for (const a of filtered) {
          if (!stats[a.userId]) {
            const u = await getDoc(doc(db, "users", a.userId));
            const username = u.exists() ? u.data().username : "Unknown";

            stats[a.userId] = {
              username,
              totalScore: 0,
              bestSpeed: 0
            };
          }

          const earned = a.accuracyScore === 1 ? a.totalScore : 0;
          stats[a.userId].totalScore += earned;
          stats[a.userId].bestSpeed = Math.max(stats[a.userId].bestSpeed, a.speedScore || 0);
        }

        const array = Object.entries(stats).map(([userId, s]) => ({
          userId,
          username: s.username,
          totalScore: s.totalScore,
          speedScore: s.bestSpeed
        }));

        array.sort((a, b) => {
          if (b.totalScore === a.totalScore) return b.speedScore - a.speedScore;
          return b.totalScore - a.totalScore;
        });

        setLeaderboard(array);
      } catch {}
    };

    fetchLiveLeaderboard();
    const interval = setInterval(fetchLiveLeaderboard, 30000);
    return () => clearInterval(interval);
  }, [questions]);

  const handleChange = (id, value) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (q) => {
    const answer = (answers[q.id] || "").trim();
    if (!answer) return alert("Enter your answer!");

    const ref = query(
      collection(db, "answers"),
      where("questionId", "==", q.id),
      where("userId", "==", auth.currentUser.uid)
    );

    const snap = await getDocs(ref);
    if (!snap.empty) return alert("Already submitted!");

    const userAns = answer.toLowerCase();
    const correct = (q.correctAnswer || "").toLowerCase();
    const accuracyScore = userAns === correct ? 1 : 0;

    const maxPoints = q.points || 10;
    const earned = accuracyScore === 1 ? maxPoints : 0;

    const release = q.releaseTime.toDate();
    const elapsed = (new Date() - release) / 60000;
    const speedScore = Math.max(0, 1 - elapsed / 60);

    await addDoc(collection(db, "answers"), {
      questionId: q.id,
      userId: auth.currentUser.uid,
      answer,
      submittedAt: new Date(),
      accuracyScore,
      speedScore,
      totalScore: earned
    });

    setSubmittedAnswers(prev => ({
      ...prev,
      [q.id]: {
        userAnswer: answer,
        correctAnswer: q.correctAnswer,
        accuracyScore
      }
    }));

    alert(`Submitted! You scored ${earned}/${maxPoints}`);
  };

  const formatTime = (s) => {
    if (s == null) return "--:--";
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    return `${h.toString().padStart(2, "0")}:${m
      .toString()
      .padStart(2, "0")}:${ss.toString().padStart(2, "0")}`;
  };

  const currentQuestion = questions[currentIndex];

  // slide animation when currentIndex changes
  useEffect(() => {
    if (!cardRef.current) return;
    cardRef.current.style.opacity = 0;
    cardRef.current.style.transform = "translateX(12px)";
    setTimeout(() => {
      if (!cardRef.current) return;
      cardRef.current.style.transition = "all 260ms cubic-bezier(.2,.9,.2,1)";
      cardRef.current.style.opacity = 1;
      cardRef.current.style.transform = "translateX(0)";
    }, 20);
  }, [currentIndex]);

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px",
        background: theme.gradients.main,
        fontFamily: "'Poppins', sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}
    >
      <div style={{ width: "100%", maxWidth: "1100px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: 900, color: theme.colors.ashCharcoal, margin: 0 }}>
            Today's Questions 🎯
          </h2>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "12px", color: theme.colors.textMuted }}>Time Left</div>
              <div style={{ fontWeight: 800, color: theme.colors.ashCharcoal }}>{formatTime(countdown)}</div>
            </div>

            {/* Circular simple timer ring */}
            <div style={{ width: "52px", height: "52px", position: "relative" }}>
              <svg viewBox="0 0 36 36" style={{ width: "52px", height: "52px" }}>
                <path
                  d="M18 2.0845
                     a 15.9155 15.9155 0 0 1 0 31.831
                     a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#eee"
                  strokeWidth="2"
                  style={{ opacity: 0.7 }}
                />
                <path
                  d="M18 2.0845
                     a 15.9155 15.9155 0 0 1 0 31.831
                     a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={theme.colors.mutedForest}
                  strokeWidth="2.5"
                  strokeDasharray={"100"}
                  strokeDashoffset={Math.max(0, 100 - (countdown || 0) / 3600 * 100)}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* progress tracker */}
        <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginBottom: "18px" }}>
          {questions.map((_, idx) => (
            <div
              key={idx}
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                background: idx === currentIndex ? theme.colors.mutedForest : "rgba(43,47,50,0.08)",
                boxShadow: idx === currentIndex ? "0 6px 18px rgba(74,95,63,0.12)" : "none",
                transition: "all 160ms ease"
              }}
            />
          ))}
        </div>

        {status === "waiting" && <p style={{ color: theme.colors.textMuted }}>Waiting for contest...</p>}
        {status === "upcoming" && <p style={{ color: theme.colors.textMuted }}>Contest starts in: {formatTime(countdown)}</p>}

        {status === "live" && currentQuestion && (
          <>
            <div
              ref={cardRef}
              style={{
                width: "100%",
                maxWidth: "900px",
                background: theme.colors.cream,
                padding: "18px",
                borderRadius: theme.radii.lg,
                boxShadow: theme.shadows.soft,
                marginBottom: "18px",
                border: `1px solid rgba(43,47,50,0.04)`
              }}
            >
              <p style={{ fontSize: "18px", fontWeight: 800, color: theme.colors.ashCharcoal, marginBottom: "12px" }}>
                {currentQuestion.question}
              </p>

              {currentQuestion.questionType === "mcq" ? (
                currentQuestion.options.map(
                  (opt, i) =>
                    opt && (
                      <label
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          padding: "10px",
                          marginBottom: "8px",
                          borderRadius: "10px",
                          border: "1px solid rgba(43,47,50,0.04)",
                          background: (answers[currentQuestion.id] === opt)
                            ? "linear-gradient(90deg, rgba(74,95,63,0.06), rgba(234,215,184,0.03))"
                            : "#fff",
                          cursor: "pointer",
                          transition: "all 160ms ease"
                        }}
                      >
                        <input
                          type="radio"
                          name={currentQuestion.id}
                          value={opt}
                          checked={answers[currentQuestion.id] === opt}
                          onChange={(e) => handleChange(currentQuestion.id, e.target.value)}
                        />
                        <div style={{ color: theme.colors.ashCharcoal }}>{opt}</div>
                      </label>
                    )
                )
              ) : (
                <textarea
                  rows={4}
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => handleChange(currentQuestion.id, e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "10px",
                    border: "1px solid rgba(43,47,50,0.06)",
                    background: "#fff",
                    color: theme.colors.ashCharcoal,
                    marginBottom: "12px",
                    outline: "none"
                  }}
                />
              )}

              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <button
                  onClick={() => handleSubmit(currentQuestion)}
                  disabled={submittedAnswers[currentQuestion.id] || countdown === 0}
                  style={{
                    padding: "12px",
                    borderRadius: "10px",
                    background: theme.colors.mutedForest,
                    color: "#fff",
                    border: "none",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {submittedAnswers[currentQuestion.id] ? "Submitted" : "Submit"}
                </button>

                <div style={{ color: theme.colors.textMuted, fontSize: "13px" }}>
                  Points: {currentQuestion.points || 10}
                </div>

                <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid rgba(43,47,50,0.06)",
                      background: "#fff",
                      cursor: "pointer"
                    }}
                  >
                    Prev
                  </button>
                  <button
                    onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid rgba(43,47,50,0.06)",
                      background: "#fff",
                      cursor: "pointer"
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>

              {submittedAnswers[currentQuestion.id] && (
                <div
                  style={{
                    marginTop: "12px",
                    padding: "12px",
                    borderRadius: "10px",
                    background: submittedAnswers[currentQuestion.id].accuracyScore ? "rgba(74,95,63,0.06)" : "rgba(200,155,104,0.06)",
                    border: `1px solid ${submittedAnswers[currentQuestion.id].accuracyScore ? "rgba(74,95,63,0.08)" : "rgba(200,155,104,0.08)"}`
                  }}
                >
                  <p style={{ margin: 0 }}>
                    <strong>Your Answer:</strong> {submittedAnswers[currentQuestion.id].userAnswer}
                  </p>
                  <p style={{ margin: "6px 0 0 0" }}>
                    <strong>Correct Answer:</strong> {submittedAnswers[currentQuestion.id].correctAnswer}
                  </p>
                </div>
              )}
            </div>

            {/* leaderboard small */}
            {leaderboard.length > 0 && (
              <div style={{ width: "100%", maxWidth: "900px", marginTop: "6px" }}>
                <h3 style={{ color: theme.colors.ashCharcoal, fontWeight: 900, marginBottom: "10px" }}>Live Leaderboard</h3>
                <div style={{ borderRadius: "12px", overflow: "hidden", background: "#fff", boxShadow: theme.shadows.soft }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead style={{ background: "#F7F6F3" }}>
                      <tr>
                        <th style={{ padding: "12px", fontWeight: 800, textAlign: "left" }}>Rank</th>
                        <th style={{ padding: "12px", fontWeight: 800, textAlign: "left" }}>Username</th>
                        <th style={{ padding: "12px", fontWeight: 800, textAlign: "left" }}>Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.slice(0, 6).map((u, idx) => (
                        <tr key={u.userId} style={idx % 2 === 0 ? { background: "#fff" } : { background: "#F7F6F3" }}>
                          <td style={{ padding: "12px", fontWeight: idx < 3 ? 900 : 700, color: theme.colors.ashCharcoal }}>
                            {idx < 3 ? (idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉") : idx + 1}
                          </td>
                          <td style={{ padding: "12px", color: theme.colors.ashCharcoal }}>{u.username}</td>
                          <td style={{ padding: "12px", color: theme.colors.ashCharcoal }}>{u.totalScore.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
