import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./Dashboard";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/signup";
import MyHabits from "./pages/MyHabits";
import WeeklyOverview from "./pages/WeeklyOverview";
import HabitWizard from "./pages/HabitWizard";
import StreakRecovery from "./pages/StreakRecovery";
import AIChat from "./pages/AIChat";
import Settings from "./pages/Settings";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <Routes>

            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route element={<ProtectedRoute />}>

                <Route path="/dashboard" element={<Dashboard />} />

                <Route path="/habits" element={<MyHabits />} />

                <Route path="/weekly" element={<WeeklyOverview />} />

                <Route path="/habit-wizard" element={<HabitWizard />} />

                <Route path="/ai-coach" element={<StreakRecovery />} />

                <Route path="/ai-chat" element={<AIChat />} />

                <Route path="/settings" element={<Settings />} />

            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
    );
}

export default App;