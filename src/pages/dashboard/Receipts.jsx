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
import AddReceiptModal from "../../components/AddReceiptModal";
import Swal from "sweetalert2";
import { Trash2 } from "lucide-react";

export default function Receipts() {
  const [showModal, setShowModal] = useState(false);
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "receipts"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setReceipts(data);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (receipt) => {
    const result = await Swal.fire({
      title: `Видалити квитанцію №${receipt.counterNumber}?`,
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
        await deleteDoc(doc(db, "receipts", receipt.id));
        Swal.fire({
          title: "Видалено!",
          text: `Квитанцію №${receipt.counterNumber} успішно видалено.`,
          icon: "success",
          timer: 1200,
          showConfirmButton: false,
        });
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Помилка",
          text: "Не вдалося видалити квитанцію.",
          confirmButtonColor: "#e53935",
        });
      }
    }
  };

  // Фільтрація і пошук
  const filteredReceipts = receipts.filter((r) => {
    const matchesSearch =
      r.counterNumber?.toLowerCase().includes(search.toLowerCase()) ||
      r.type?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus ? r.status === filterStatus : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#e0ecff] py-10 px-6">
      <div className="max-w-6xl mx-auto bg-white shadow-xl rounded-2xl p-8 border border-blue-100">
        {showModal && <AddReceiptModal onClose={() => setShowModal(false)} />}
        {/* Пошук і фільтри */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <input
            type="text"
            placeholder="Пошук за номером або типом..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-1/2 border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
          />

          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
            >
              <option value="">Статус (усі)</option>
              <option value="не підтверджено">Не підтверджено</option>
              <option value="підтверджено">Підтверджено</option>
            </select>
          </div>
        </div>

        {/* Таблиця */}
        {filteredReceipts.length === 0 ? (
          <p className="text-center text-gray-500 mt-6">
            Квитанцій не знайдено
          </p>
        ) : (
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto rounded-lg border border-blue-100">
            <table className="min-w-full border border-blue-100 rounded-xl overflow-hidden">
              <thead className="bg-[#1e3a8a] text-white text-left">
                <tr>
                  <th className="py-3 px-4">№ лічильника</th>
                  <th className="py-3 px-4">Тип</th>
                  <th className="py-3 px-4">Об’єм (м³)</th>
                  <th className="py-3 px-4">% пільг</th>
                  <th className="py-3 px-4">% субсидій</th>
                  <th className="py-3 px-4">До сплати</th>
                  <th className="py-3 px-4">Статус</th>
                  <th className="py-3 px-4">Дата</th>
                  <th className="py-3 px-4 text-center">Дії</th>
                </tr>
              </thead>
              <tbody>
                {filteredReceipts.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b hover:bg-blue-50 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-[#1e3a8a]">
                      {r.counterNumber}
                    </td>
                    <td className="py-3 px-4">{r.type}</td>
                    <td className="py-3 px-4">{r.volume}</td>
                    <td className="py-3 px-4">{r.benefitPercent || 0}%</td>
                    <td className="py-3 px-4">{r.subsidyPercent || 0}%</td>
                    <td className="py-3 px-4 font-semibold text-[#1e3a8a]">
                      {r.totalPrice} грн
                    </td>
                    <td
                      className={`py-3 px-4 font-medium ${
                        r.status === "підтверджено"
                          ? "text-green-600"
                          : "text-red-300"
                      }`}
                    >
                      {r.status}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {r.createdAt?.seconds
                        ? new Date(r.createdAt.seconds * 1000)
                            .toLocaleString("uk-UA", {
                              day: "2-digit",
                              month: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                            .replace(",", " /")
                        : "—"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDelete(r)}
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
            Додати квитанцію
          </button>
        </div>
    </div>
  );
}
