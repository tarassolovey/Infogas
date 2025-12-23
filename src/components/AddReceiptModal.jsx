import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import Swal from "sweetalert2";

export default function AddReceiptModal({ onClose }) {
  const [form, setForm] = useState({
    counterId: "",
    volume: "",
    benefitPercent: 0,
    subsidyPercent: 0,
  });
  const [counters, setCounters] = useState([]);
  const [price, setPrice] = useState(0);

  const [allowBenefit, setAllowBenefit] = useState(false);
  const [allowSubsidy, setAllowSubsidy] = useState(false);

  useEffect(() => {
    const selected = counters.find((c) => c.id === form.counterId);
    if (selected) {
      setAllowBenefit(selected.hasBenefit);
      setAllowSubsidy(selected.hasSubsidy);
    } else {
      setAllowBenefit(false);
      setAllowSubsidy(false);
    }
  }, [form.counterId, counters]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const loadCounters = async () => {
      const q = query(
        collection(db, "counters"),
        where("userId", "==", user.uid)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setCounters(list);
    };
    loadCounters();
  }, []);

  // Автоматичний перерахунок ціни
  useEffect(() => {
    const selected = counters.find((c) => c.id === form.counterId);
    if (!selected) return setPrice(0);

    const base =
      parseFloat(selected.tariff || 0) * parseFloat(form.volume || 0);
    const benefit = (base * (parseFloat(form.benefitPercent) || 0)) / 100;
    const subsidy = (base * (parseFloat(form.subsidyPercent) || 0)) / 100;
    setPrice((base - benefit - subsidy).toFixed(2));
  }, [form, counters]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Користувач не авторизований");

      const selected = counters.find((c) => c.id === form.counterId);
      if (!selected) throw new Error("Оберіть лічильник");

      const receiptData = {
        userId: user.uid,
        counterId: selected.id,
        counterNumber: selected.number,
        type: selected.type,
        volume: parseFloat(form.volume),
        benefitPercent: parseFloat(form.benefitPercent),
        subsidyPercent: parseFloat(form.subsidyPercent),
        totalPrice: parseFloat(price),
        createdAt: serverTimestamp(),
        status: "не підтверджено",
      };

      await addDoc(collection(db, "receipts"), receiptData);
      Swal.fire({
        icon: "success",
        title: "Квитанцію додано!",
        timer: 1000,
        showConfirmButton: false,
      });
      onClose();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Помилка",
        text: error.message || "Не вдалося додати квитанцію.",
        confirmButtonColor: "#e53935",
      });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
      <div className="bg-white w-full max-w-lg mx-4 rounded-2xl shadow-2xl p-8 border border-blue-100">
        <h2 className="text-2xl font-bold text-[#1e3a8a] mb-6 text-center">
          Додати квитанцію
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Лічильник */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Виберіть лічильник
            </label>
            <select
              name="counterId"
              value={form.counterId}
              onChange={handleChange}
              className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              required
            >
              <option value="">Оберіть лічильник</option>
              {counters.map((c) => (
                <option key={c.id} value={c.id}>
                  №{c.number} — {c.type} ({c.address})
                </option>
              ))}
            </select>
          </div>

          {/* Об’єм */}
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
              Об’єм спожитого газу (м³)
            </label>
            <input
              type="number"
              step="0.01"
              name="volume"
              value={form.volume}
              onChange={handleChange}
              placeholder="Наприклад: 123.45"
              className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              required
            />
          </div>

          {/* Відсотки пільг і субсидій */}
          <div className="flex gap-6">
            <div className="flex-1">
              <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
                % пільг
              </label>
              <input
                type="number"
                name="benefitPercent"
                value={form.benefitPercent}
                onChange={handleChange}
                min="0"
                max="100"
                disabled={!allowBenefit}
                className={`w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none ${
                  !allowBenefit
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : ""
                }`}
              />
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-[#1e3a8a] mb-1">
                % субсидій
              </label>
              <input
                type="number"
                name="subsidyPercent"
                value={form.subsidyPercent}
                onChange={handleChange}
                min="0"
                max="100"
                disabled={!allowSubsidy}
                className={`w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none ${
                  !allowSubsidy
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : ""
                }`}
              />
            </div>
          </div>

          {/* Автоматичний розрахунок */}
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg text-center text-lg font-semibold text-[#1e3a8a]">
            До сплати: {price > 0 ? `${price} грн` : "—"}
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
