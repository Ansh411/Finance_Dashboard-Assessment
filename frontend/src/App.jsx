import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "react-hot-toast";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Records from "./pages/Records";
import Users from "./pages/Users";

const App = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster position="top-right" />
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />

                    <Route path="/dashboard" element={
                        <ProtectedRoute roles={["admin", "analyst", "viewer"]}>
                            <Dashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/records" element={
                        <ProtectedRoute roles={["admin", "analyst", "viewer"]}>
                            <Records />
                        </ProtectedRoute>
                    } />

                    <Route path="/users" element={
                        <ProtectedRoute roles={["admin"]}>
                            <Users />
                        </ProtectedRoute>
                    } />

                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
};

export default App;