import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import { Link } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [counters, setCounters] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCounters, setFilterCounters] = useState("");
  const [filterReceipts, setFilterReceipts] = useState("");

  useEffect(() => {
    const loadData = async () => {
      const usersSnap = await getDocs(collection(db, "users"));
      const countersSnap = await getDocs(collection(db, "counters"));
      const receiptsSnap = await getDocs(collection(db, "receipts"));

      setUsers(usersSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      setCounters(
        countersSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      );
      setReceipts(
        receiptsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      );
    };

    loadData();
  }, []);

  // Формуємо список користувачів з кількістю лічильників та квитанцій
  const usersData = users.map((u) => {
    const userCounters = counters.filter((c) => c.userId === u.id);
    const userReceipts = receipts.filter((r) => r.userId === u.id);

    const activeCounters = userCounters.filter(
      (c) => c.status === "активний"
    ).length;
    const activeReceipts = userReceipts.filter(
      (r) => r.status === "підтверджено"
    ).length;

    return {
      ...u,
      countersCount: userCounters.length,
      receiptsCount: userReceipts.length,
      activeCounters,
      activeReceipts,
    };
  });

  // Фільтрація + пошук
  const filteredUsers = usersData.filter((u) => {
    const matchesSearch =
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.toLowerCase().includes(search.toLowerCase()) ||
      u.address?.toLowerCase().includes(search.toLowerCase());

    const matchesCounters =
      filterCounters === "active"
        ? u.activeCounters > 0
        : filterCounters === "inactive"
        ? u.activeCounters === 0
        : true;

    const matchesReceipts =
      filterReceipts === "active"
        ? u.activeReceipts > 0
        : filterReceipts === "inactive"
        ? u.activeReceipts === 0
        : true;

    return matchesSearch && matchesCounters && matchesReceipts;
  });

  return (
    <>
      <AdminHeader />
      <div className="min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#e0ecff] py-10 px-6">
        <div className="max-w-6xl mx-auto bg-white shadow-xl rounded-2xl p-8 border border-blue-100">
          {/* Пошук і фільтри */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <input
              type="text"
              placeholder="Пошук за ПІБ, поштою, номером або адресою..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full md:w-1/2 border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
            />

            <div className="flex gap-3">
              <select
                value={filterCounters}
                onChange={(e) => setFilterCounters(e.target.value)}
                className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              >
                <option value="">Лічильники (усі)</option>
                <option value="active">Активні</option>
                <option value="inactive">Неактивні</option>
              </select>

              <select
                value={filterReceipts}
                onChange={(e) => setFilterReceipts(e.target.value)}
                className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-[#2563eb] outline-none"
              >
                <option value="">Квитанції (усі)</option>
                <option value="active">Підтверджені</option>
                <option value="inactive">Не підтверджені</option>
              </select>
            </div>
          </div>

          {/* Таблиця користувачів */}
          {filteredUsers.length === 0 ? (
            <p className="text-center text-gray-500 mt-6">
              Користувачів не знайдено
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border border-blue-100 rounded-xl overflow-hidden">
                <thead className="bg-[#1e3a8a] text-white text-left">
                  <tr>
                    <th className="py-3 px-4">ПІБ</th>
                    <th className="py-3 px-4">Пошта</th>
                    <th className="py-3 px-4">Телефон</th>
                    <th className="py-3 px-4 text-center">Лічильники</th>
                    <th className="py-3 px-4 text-center">Квитанції</th>
                    <th className="py-3 px-4 text-center">Дії</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b hover:bg-blue-50 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-[#1e3a8a]">
                        {u.fullName}
                      </td>
                      <td className="py-3 px-4">{u.email}</td>
                      <td className="py-3 px-4">{u.phone || "—"}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-green-600 font-semibold">
                          {u.activeCounters}
                        </span>
                        <span className="text-gray-400"> / </span>
                        <span className="text-red-500 font-semibold">
                          {u.countersCount - u.activeCounters}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="text-green-600 font-semibold">
                          {u.activeReceipts}
                        </span>
                        <span className="text-gray-400"> / </span>
                        <span className="text-red-500 font-semibold">
                          {u.receiptsCount - u.activeReceipts}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Link
                          to={`/admin/user/${u.id}`}
                          className="text-[#2563eb] hover:underline hover:text-[#1e3a8a] font-medium transition"
                        >
                          Більше →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
