import { useState, useEffect } from "react";
import { auth, db } from "../../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  updatePassword,
  updateProfile,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import Swal from "sweetalert2";
import { Eye, EyeOff } from "lucide-react";
export default function Profile() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    accountNumber: "",
    newPassword: "",
    currentPassword: "",
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const docRef = doc(db, "users", user.uid);
      const snap = await getDoc(docRef);

      if (snap.exists()) {
        setForm((prev) => ({
          ...prev,
          ...snap.data(),
          email: user.email || "",
        }));
      } else {
        // створюємо документ, якщо його немає
        await setDoc(docRef, {
          fullName: user.displayName || "",
          email: user.email || "",
          phone: "",
          address: "",
          accountNumber: "",
        });
      }
      setLoading(false);
    };

    fetchData();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (form.newPassword) {
        if (!form.currentPassword) {
          setMessage("Введіть поточний пароль для зміни паролю");
          return;
        }
        const credential = EmailAuthProvider.credential(
          user.email,
          form.currentPassword
        );
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, form.newPassword);
      }

      await updateProfile(user, {
        displayName: form.fullName,
      });

      await setDoc(
        doc(db, "users", user.uid),
        {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          address: form.address,
        },
        { merge: true }
      );

      setMessage("Профіль успішно оновлено!");
    } catch (err) {
      setMessage("Помилка: " + err.message);
    }
  };
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const deleteUserAccount = async () => {
    const confirmed = await Swal.fire({
      title: "Ви впевнені?",
      text: "Цю дію неможливо скасувати!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Так, видалити",
      cancelButtonText: "Скасувати",
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#aaa",
    });

    if (!confirmed.isConfirmed) return;

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        prompt("Для підтвердження введіть свій пароль:")
      );
      await reauthenticateWithCredential(user, credential);

      await setDoc(doc(db, "users", user.uid), {}, { merge: false }); // очищення
      await user.delete();

      Swal.fire("Видалено!", "Ваш профіль було видалено.", "success");
    } catch (err) {
      Swal.fire(
        "Помилка!",
        err.message || "Не вдалося видалити профіль",
        "error"
      );
    }
  };

  if (loading)
    return (
      <div className="text-center mt-10 text-[#1e3a8a] font-medium">
        Завантаження...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1e3a8a]/10 to-[#2563eb]/10 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-blue-100">
        <h2 className="text-3xl font-extrabold text-[#1e3a8a] mb-8 text-center">
          Мій профіль
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* ПІБ */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Прізвище, ім’я, по батькові
            </label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
              placeholder="Ваше ПІБ"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Електронна пошта
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg bg-gray-50 focus:outline-none"
              readOnly
            />
          </div>

          {/* Телефон */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Номер телефону
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
              placeholder="+380XXXXXXXXX"
            />
          </div>

          {/* Адреса */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Адреса
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
              placeholder="Вулиця, будинок, квартира"
            />
          </div>

          {/* Номер рахунку (тільки для перегляду) */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Номер рахунку
            </label>
            <input
              type="text"
              name="accountNumber"
              value={form.accountNumber || "—"}
              className="w-full border border-blue-200 p-3 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
              readOnly
            />
          </div>

          {/* Зміна паролю */}
          <div className="grid md:grid-cols-2 gap-5 mt-4">
            <div className="relative">
              <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
                Поточний пароль
              </label>
              <input
                type={showCurrentPassword ? "text" : "password"}
                name="currentPassword"
                value={form.currentPassword}
                onChange={handleChange}
                className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition pr-10"
                placeholder="Введіть поточний пароль"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-[38px] text-gray-500 hover:text-[#2563eb] transition"
              >
                {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
                Новий пароль
              </label>
              <input
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={handleChange}
                className="w-full border border-blue-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition"
                placeholder="Новий пароль (за бажанням)"
              />
            </div>
          </div>

          {message && (
            <p className="text-center text-[#2563eb] font-medium">{message}</p>
          )}

          <button
            type="submit"
            className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] hover:opacity-90 transition text-white font-semibold py-3 rounded-lg shadow-md mt-4"
          >
            Зберегти зміни
          </button>

          <button
            type="button"
            onClick={deleteUserAccount}
            className="text-red-600 hover:bg-red-100 hover:text-red-800 font-semibold py-2 px-4 rounded transition mt-2"
          >
            Видалити профіль
          </button>
        </form>
      </div>
    </div>
  );
}
