import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      form.email === "admin_info@gmail.com" &&
      form.password === "admin_info"
    ) {
      navigate("/admin");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, form.email, form.password);
      navigate("/dashboard/profile");
    } catch (err) {
      setError("Невірна пошта або пароль");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1e3a8a]/10 to-[#2563eb]/10 px-4">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md p-10 rounded-2xl shadow-2xl border border-blue-100">
        <h2 className="text-3xl font-extrabold text-[#1e3a8a] mb-6 text-center">
          Вхід 
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Електронна пошта
            </label>
            <input
              type="email"
              name="email"
              placeholder="Введіть email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Пароль
            </label>
            <input
              type="password"
              name="password"
              placeholder="Введіть пароль"
              value={form.password}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
              required
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm text-center -mt-2">{error}</p>
          )}

          <button
            type="submit"
            className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] hover:opacity-90 transition text-white font-semibold py-3 rounded-lg shadow-md"
          >
            Увійти
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Немає профілю? {" "}
          <a
            href="/register"
            rel="noopener noreferrer"
            className="text-[#2563eb] font-medium hover:underline"
          >
            Зареєструйтесь!
          </a>
        </p>
      </div>
    </div>
  );
}
