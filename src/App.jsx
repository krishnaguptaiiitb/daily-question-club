import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Question from "./pages/Question";
import ProtectedRoute from "./ProtectedRoute";
import Leaderboard from "./pages/Leaderboard";
import GradeAnswers from "./pages/GradeAnswers";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        }
      />

      <Route
        path="/question"
        element={
          <ProtectedRoute>
            <Question />
          </ProtectedRoute>
        }
      />

      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute>
            <Leaderboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/grade-answers"
        element={
          <ProtectedRoute>
            <GradeAnswers />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
