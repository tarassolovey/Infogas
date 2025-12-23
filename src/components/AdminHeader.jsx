import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function AdminHeader() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <header className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] shadow-md py-4 px-6 flex flex-col md:flex-row md:items-center md:justify-between text-white rounded-b-2xl">
      {/* Логотип */}
      <Link
        to="/admin"
        className="text-2xl font-extrabold tracking-wide hover:opacity-90 transition flex items-center gap-2"
      >
        <span className="text-white">Info</span>
        <span className="text-blue-200">Gas Admin</span>
      </Link>

      {/* Навігація */}
      <nav className="flex items-center gap-6 mt-3 md:mt-0 text-lg">
        <Link
          to="/admin"
          className="hover:text-blue-200 hover:underline transition"
        >
          Користувачі
        </Link>
        <Link
          to="/admin/statistics"
          className="hover:text-blue-200 hover:underline transition"
        >
          Статистика
        </Link>

        <button
          onClick={handleLogout}
          className="border border-white px-4 py-1.5 rounded-xl hover:bg-white hover:text-[#1e3a8a] transition font-medium"
        >
          Вийти
        </button>
      </nav>
    </header>
  );
}
