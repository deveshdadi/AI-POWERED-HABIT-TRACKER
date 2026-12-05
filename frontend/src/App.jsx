import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./Dashboard";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MyHabits from "./pages/MyHabits";
import WeeklyOverview from "./pages/WeeklyOverview";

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

            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
    );
}

export default App;