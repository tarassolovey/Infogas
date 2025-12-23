import { useState } from "react";
import { auth, db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import Swal from "sweetalert2";

export default function AddCounterModal({ onClose }) {
  const [form, setForm] = useState({
    number: "",
    type: "",
    address: "",
    hasBenefit: false,
    hasSubsidy: false,
    tariff: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Користувач не авторизований");

      // Структура об'єкта для збереження
      const counterData = {
        ...form,
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: "неактивний", 
        reading: 0,
        lastChecked: null,
      };

      await addDoc(collection(db, "counters"), counterData);

      Swal.fire({
        icon: "success",
        title: "Лічильник додано!",
        timer: 1000,
        showConfirmButton: false,
      });

      onClose();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Помилка",
        text: error.message || "Не вдалося зберегти лічильник.",
        confirmButtonColor: "#e53935",
      });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
      <div className="bg-white w-full max-w-lg mx-4 rounded-2xl shadow-2xl p-8 relative border border-blue-100">
        <h2 className="text-2xl font-bold text-[#1e3a8a] mb-6 text-center">
          Додати лічильник
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Номер */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Номер лічильника
            </label>
            <input
              type="text"
              name="number"
              value={form.number}
              onChange={handleChange}
              placeholder="Введіть номер"
              className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              required
            />
          </div>

          {/* Тип */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Тип лічильника
            </label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              required
            >
              <option value="">Оберіть тип</option>
              <option value="однотарифний">Однотарифний</option>
              <option value="багатотарифний">Багатотарифний</option>
              <option value="побутовий">Побутовий</option>
              <option value="промисловий">Промисловий</option>
            </select>
          </div>

          {/* Адреса */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Адреса встановлення
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Введіть адресу"
              className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              required
            />
          </div>

          {/* Пільги/субсидії */}
          <div className="flex gap-6 items-center">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="hasBenefit"
                checked={form.hasBenefit}
                onChange={handleChange}
                className="accent-[#2563eb] w-4 h-4"
              />
              Є пільги
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="hasSubsidy"
                checked={form.hasSubsidy}
                onChange={handleChange}
                className="accent-[#2563eb] w-4 h-4"
              />
              Є субсидії
            </label>
          </div>

          {/* Тариф */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Тариф (грн/м³)
            </label>
            <input
              type="number"
              step="0.01"
              name="tariff"
              value={form.tariff}
              onChange={handleChange}
              placeholder="Наприклад: 7.89"
              className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              required
            />
          </div>

          {/* Кнопки */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition"
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] text-white font-semibold hover:scale-105 transition-transform duration-300"
            >
              Зберегти
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
