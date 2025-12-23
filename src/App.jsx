import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Header from "./components/Header";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AdminPage from "./pages/AdminPage";
import AdminPageStatistics from "./pages/AdminPageStatistics";
import Profile from "./pages/dashboard/Profile";
import Counters from "./pages/dashboard/Counters";
import Receipts from "./pages/dashboard/Receipts";
import Reports from "./pages/dashboard/Reports";
import Documents from "./pages/dashboard/Documents";
import AdminUserDetails from "./pages/AdminUserDetails";
import AIAnalysis from "./pages/dashboard/AIAnalysis";

function AppContent() {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdminPath && <Header />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
     
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/statistics" element={<AdminPageStatistics />} />
        <Route path="/admin/user/:userId" element={<AdminUserDetails  />} />    
        

        <Route path="/dashboard" element={<Dashboard />}>
          <Route path="profile" element={<Profile />} />
          <Route path="receipts" element={<Receipts />} />
          <Route path="reports" element={<Reports />} />
          <Route path="documents" element={<Documents />} />
          <Route path="сounters" element={<Counters />} />
          <Route path="aianalysis" element={<AIAnalysis  />} />

        </Route>
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
