import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "../firebase";
import {  doc, setDoc, serverTimestamp, getDocs, collection, query, where } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // === Генератор унікального рахунку ===
  const generateAccountNumber = async () => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let accountNumber = "";

    while (true) {
      // Формат типу "NG-340"
      const prefix =
        letters[Math.floor(Math.random() * letters.length)] +
        letters[Math.floor(Math.random() * letters.length)];
      const digits = Math.floor(100 + Math.random() * 900); // 3 цифри
      accountNumber = `${prefix}-${digits}`;

      // Перевірка у Firestore, щоб не повторювався
      const q = query(collection(db, "users"), where("accountNumber", "==", accountNumber));
      const existing = await getDocs(q);
      if (existing.empty) break; // якщо унікальний — вихід із циклу
    }

    return accountNumber;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // 1. Реєстрація користувача
      const userCredential = await createUserWithEmailAndPassword(auth, form.email, form.password);
      const user = userCredential.user;

      // 2. Генерація унікального рахунку
      const accountNumber = await generateAccountNumber();

      // 3. Оновлення профілю (ім’я користувача)
      await updateProfile(user, { displayName: form.fullName });

      // 4. Запис у Firestore
      await setDoc(doc(db, "users", user.uid), {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        accountNumber: accountNumber, // ✅ нове поле
        createdAt: serverTimestamp(),
      });

      // 5. Перенаправлення після успіху
      navigate("/dashboard/profile");
    } catch (err) {
      setError("Помилка реєстрації. Перевірте введені дані або спробуйте інший email.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1e3a8a]/10 to-[#2563eb]/10 px-4">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md p-10 rounded-2xl shadow-2xl border border-blue-100">
        <h2 className="text-3xl font-extrabold text-[#1e3a8a] mb-6 text-center">
          Реєстрація в InfoGas
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Прізвище, ім’я, по батькові
            </label>
            <input
              type="text"
              name="fullName"
              placeholder="Введіть повне ім’я"
              value={form.fullName}
              onChange={handleChange}
              required
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
            />
          </div>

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
              required
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Номер телефону
            </label>
            <input
              type="tel"
              name="phone"
              placeholder="+380XXXXXXXXX"
              value={form.phone}
              onChange={handleChange}
              required
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Адреса
            </label>
            <input
              type="text"
              name="address"
              placeholder="Вулиця, будинок, квартира"
              value={form.address}
              onChange={handleChange}
              required
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Пароль
            </label>
            <input
              type="password"
              name="password"
              placeholder="Створіть пароль"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm text-center -mt-2">{error}</p>
          )}

          <button
            type="submit"
            className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] hover:opacity-90 transition text-white font-semibold py-3 rounded-lg shadow-md"
          >
            Зареєструватися
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Повернутись на{" "}
          <a
            href="/"
            rel="noopener noreferrer"
            className="text-[#2563eb] font-medium hover:underline"
          >
            головну
          </a>
        </p>
      </div>
    </div>
  );
}
