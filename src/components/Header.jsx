import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function Header() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <header className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] text-white shadow-md py-4 px-6 flex flex-col md:flex-row md:items-center md:justify-between rounded-b-xl">
      {/* Логотип */}
      <Link
        to="/"
        className="text-3xl font-extrabold tracking-wide hover:opacity-90 transition flex items-center gap-2"
      >
        <span className="text-white">Info</span>
        <span className="text-blue-200">Gas</span>
      </Link>

      {/* Навігація */}
      <nav className="flex flex-wrap items-center justify-center md:justify-end gap-4 mt-3 md:mt-0 text-sm md:text-base font-medium">
        {user ? (
          <>
            <Link
              to="/dashboard/profile"
              className="hover:text-blue-200 hover:underline transition"
            >
              Профіль
            </Link>
            <Link
              to="/dashboard/сounters"
              className="hover:text-blue-200 hover:underline transition"
            >
              Лічильники
            </Link>
            <Link
              to="/dashboard/receipts"
              className="hover:text-blue-200 hover:underline transition"
            >
              Квитанції
            </Link>
                        <Link
              to="/dashboard/reports"
              className="hover:text-blue-200 hover:underline transition"
            >
              Звіти
            </Link>
                                    <Link
              to="/dashboard/aianalysis"
              className="hover:text-blue-200 hover:underline transition"
            >
              AI-Аналіз
            </Link>
            <Link
              to="/dashboard/documents"
              className="hover:text-blue-200 hover:underline transition"
            >
              Документація
            </Link>
            <button
              onClick={handleLogout}
              className="border border-white px-4 py-1.5 rounded-xl hover:bg-white hover:text-[#1e3a8a] transition"
            >
              Вийти
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="border border-white px-4 py-1.5 rounded-xl hover:bg-white hover:text-[#1e3a8a] transition"
            >
              Увійти
            </Link>
            <Link
              to="/register"
              className="border border-white px-4 py-1.5 rounded-xl hover:bg-white hover:text-[#1e3a8a] transition"
            >
              Реєстрація
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
