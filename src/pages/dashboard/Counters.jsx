import { useState, useEffect } from "react";
import { db, auth } from "../../firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
} from "firebase/firestore";
import AddCounterModal from "../../components/AddCounterModal";
import Swal from "sweetalert2";
import { Trash2 } from "lucide-react";

export default function Counters() {
  const [showModal, setShowModal] = useState(false);
  const [counters, setCounters] = useState([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "counters"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setCounters(data);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (counter) => {
    const result = await Swal.fire({
      title: `Видалити лічильник №${counter.number}?`,
      text: "Цю дію неможливо скасувати!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Так, видалити",
      cancelButtonText: "Скасувати",
      confirmButtonColor: "#e53935",
      cancelButtonColor: "#9ca3af",
    });

    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(db, "counters", counter.id));
        Swal.fire({
          title: "Видалено!",
          text: `Лічильник №${counter.number} успішно видалено.`,
          icon: "success",
          timer: 1200,
          showConfirmButton: false,
        });
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Помилка",
          text: "Не вдалося видалити лічильник.",
          confirmButtonColor: "#e53935",
        });
      }
    }
  };

  // Фільтрація та пошук
  const filteredCounters = counters.filter((c) => {
    const matchesSearch =
      c.number.toLowerCase().includes(search.toLowerCase()) ||
      c.type.toLowerCase().includes(search.toLowerCase()) ||
      c.address.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType ? c.type === filterType : true;
    const matchesStatus = filterStatus ? c.status === filterStatus : true;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#e0ecff] py-10 px-6">
      <div className="max-w-6xl mx-auto bg-white shadow-xl rounded-2xl p-8 border border-blue-100">
        {showModal && <AddCounterModal onClose={() => setShowModal(false)} />}

        {/* Пошук і фільтри */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <input
            type="text"
            placeholder="Пошук за номером, типом або адресою..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-1/2 border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
          />

          <div className="flex gap-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
            >
              <option value="">Тип (усі)</option>
              <option value="однотарифний">Однотарифний</option>
              <option value="багатотарифний">Багатотарифний</option>
              <option value="побутовий">Побутовий</option>
              <option value="промисловий">Промисловий</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
            >
              <option value="">Статус (усі)</option>
              <option value="неактивний">Неактивний</option>
              <option value="активний">Активний</option>
            </select>
          </div>
        </div>

        {/* Таблиця */}
        {filteredCounters.length === 0 ? (
          <p className="text-center text-gray-500 mt-6">
            Лічильників не знайдено
          </p>
        ) : (
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-blue-100">
            <table className="min-w-full border border-blue-100 rounded-xl overflow-hidden">
              <thead className="bg-[#1e3a8a] text-white text-left">
                <tr>
                  <th className="py-3 px-4">№</th>
                  <th className="py-3 px-4">Тип</th>
                  <th className="py-3 px-4">Адреса</th>
                  <th className="py-3 px-4">Пільги</th>
                  <th className="py-3 px-4">Субсидія</th>
                  <th className="py-3 px-4">Тариф</th>
                  <th className="py-3 px-4">Статус</th>
                  <th className="py-3 px-4 text-center">Дії</th>
                </tr>
              </thead>
              <tbody>
                {filteredCounters.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b hover:bg-blue-50 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-[#1e3a8a]">
                      {c.number}
                    </td>
                    <td className="py-3 px-4">{c.type}</td>
                    <td className="py-3 px-4">{c.address}</td>
                    <td className="py-3 px-4">{c.hasBenefit ? "Так" : "Ні"}</td>
                    <td className="py-3 px-4">{c.hasSubsidy ? "Так" : "Ні"}</td>
                    <td className="py-3 px-4">{c.tariff} грн/м³</td>
                    <td
                      className={`py-3 px-4 font-medium ${
                        c.status === "активний"
                          ? "text-green-600"
                          : "text-red-300"
                      }`}
                    >
                      {c.status}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDelete(c)}
                        className="text-gray-500 hover:text-red-600 transition"
                      >
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="flex justify-center mt-8">
        <button
          onClick={() => setShowModal(true)}
          className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] text-white font-semibold px-8 py-3 rounded-lg shadow-md hover:scale-105 transition-transform duration-300"
        >
          Додати лічильник
        </button>
      </div>
    </div>
  );
}
