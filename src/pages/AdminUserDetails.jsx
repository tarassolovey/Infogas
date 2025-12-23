import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { db } from "../firebase";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import AdminHeader from "../components/AdminHeader";
import Swal from "sweetalert2";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function AdminUserDetails() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [counters, setCounters] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const COLORS = ["#2563eb", "#cbd5e1"];

  useEffect(() => {
    const loadData = async () => {
      try {
        const userSnap = await getDoc(doc(db, "users", userId));
        if (userSnap.exists()) setUser(userSnap.data());

        const countersSnap = await getDocs(
          query(collection(db, "counters"), where("userId", "==", userId))
        );
        setCounters(countersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

        const receiptsSnap = await getDocs(
          query(collection(db, "receipts"), where("userId", "==", userId))
        );
        setReceipts(receiptsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [userId]);

  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) return "—";
    const d = timestamp.toDate();
    return `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1)
      .toString()
      .padStart(2, "0")} ${d.getHours().toString().padStart(2, "0")}:${d
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;
  };

  const toggleStatus = async (collectionName, id, currentStatus) => {
    const newStatus =
      currentStatus === "активний" || currentStatus === "підтверджено"
        ? "неактивний"
        : collectionName === "counters"
        ? "активний"
        : "підтверджено";

    await updateDoc(doc(db, collectionName, id), { status: newStatus });

    Swal.fire({
      icon: "success",
      title: "Статус оновлено",
      text: `Новий статус: ${newStatus}`,
      timer: 1500,
      showConfirmButton: false,
    });

    if (collectionName === "counters")
      setCounters((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
      );
    else
      setReceipts((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
  };

  const activeCounters = counters.filter((c) => c.status === "активний").length;
  const activeReceipts = receipts.filter(
    (r) => r.status === "підтверджено"
  ).length;
  const volumeData = receipts.map((r) => ({
    date: formatDate(r.createdAt),
    volume: r.volume,
  }));

  if (loading)
    return (
      <>
        <AdminHeader />
        <div className="flex items-center justify-center min-h-screen text-blue-800 text-xl font-semibold">
          Завантаження...
        </div>
      </>
    );

  return (
    <>
      <AdminHeader />
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 py-10 px-6">
        <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-lg border border-blue-100 p-8">
          {/* --- Назад --- */}
          <Link
            to="/admin"
            className="inline-flex items-center text-blue-800 hover:text-blue-600 transition mb-6"
          >
            <ArrowLeft size={20} className="mr-2" /> Назад
          </Link>

          {/* --- Основна інформація --- */}
          <h1 className="text-3xl font-extrabold text-blue-900 mb-4 text-center">
            {user?.fullName}
          </h1>

<div className="relative mb-10">
  <div className="absolute -inset-1 bg-gradient-to-r from-blue-100 to-slate-100 rounded-3xl blur-sm opacity-70"></div>
  <div className="relative bg-white border border-blue-100 rounded-3xl shadow-md p-6 md:p-8">
    <h3 className="text-2xl font-bold text-blue-900 mb-6 flex items-center gap-2">

      Дані користувача
    </h3>

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-5 text-gray-700">
      <div>
        <p className="text-sm text-gray-500 mb-1">Пошта</p>
        <p className="font-medium text-gray-800 truncate">{user?.email || "—"}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-1">Телефон</p>
        <p className="font-medium text-gray-800">{user?.phone || "—"}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-1">Адреса</p>
        <p className="font-medium text-gray-800 break-words">{user?.address || "—"}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-1">Номер рахунку</p>
        <p className="font-medium text-gray-800">{user?.accountNumber || "—"}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-1">Дата створення акаунту</p>
        <p className="font-medium text-gray-800">{formatDate(user?.createdAt)}</p>
      </div>
    </div>
  </div>
</div>


          {/* --- Дашборд --- */}
          <div className="grid md:grid-cols-3 gap-6 text-center mb-12">
            <div className="bg-slate-50 p-4 rounded-xl border">
              <h3 className="font-semibold text-blue-800 mb-2">
                Лічильники (активні/всього)
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Активні", value: activeCounters },
                      {
                        name: "Неактивні",
                        value: counters.length - activeCounters,
                      },
                    ]}
                    dataKey="value"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {COLORS.map((c, i) => (
                      <Cell key={i} fill={c} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <p className="text-sm text-gray-500 mt-1">
                {activeCounters} / {counters.length} активних
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border">
              <h3 className="font-semibold text-blue-800 mb-2">
                Квитанції (підтверджені/всього)
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Підтверджені", value: activeReceipts },
                      { name: "Інші", value: receipts.length - activeReceipts },
                    ]}
                    dataKey="value"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {COLORS.map((c, i) => (
                      <Cell key={i} fill={c} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <p className="text-sm text-gray-500 mt-1">
                {activeReceipts} / {receipts.length} підтверджено
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border">
              <h3 className="font-semibold text-blue-800 mb-2">
                Об’єм газу за датою
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={volumeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" hide />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="volume"
                    stroke="#2563eb"
                    strokeWidth={2}
                    name="Обʼєм"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* --- Лічильники --- */}
          <h2 className="text-2xl font-bold text-blue-900 mb-4 border-b border-blue-100 pb-2">
            Лічильники
          </h2>
          {counters.length === 0 ? (
            <p className="text-gray-500 mb-8">Немає лічильників</p>
          ) : (
            <div className="overflow-x-auto mb-10">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-blue-50 text-blue-900">
                  <tr>
                    <th className="py-3 px-4">№</th>
                    <th className="py-3 px-4">Тип</th>
                    <th className="py-3 px-4">Тариф</th>
                    <th className="py-3 px-4">Пільга</th>
                    <th className="py-3 px-4">Субсидія</th>
                    <th className="py-3 px-4">Статус</th>
                    <th className="py-3 px-4">Дія</th>
                  </tr>
                </thead>
                <tbody>
                  {counters.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b hover:bg-blue-50 transition"
                    >
                      <td className="py-3 px-4 font-semibold">{c.number}</td>
                      <td className="py-3 px-4">{c.type}</td>
                      <td className="py-3 px-4">{c.tariff} грн/м³</td>
                      <td className="py-3 px-4">
                        {c.hasBenefit ? "Так" : "Ні"}
                      </td>
                      <td className="py-3 px-4">
                        {c.hasSubsidy ? "Так" : "Ні"}
                      </td>
                      <td
                        className={`py-3 px-4 font-medium ${
                          c.status === "активний"
                            ? "text-green-600"
                            : "text-gray-400"
                        }`}
                      >
                        {c.status}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() =>
                            toggleStatus("counters", c.id, c.status)
                          }
                          className="px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1 text-sm"
                        >
                          {c.status === "активний" ? (
                            <XCircle size={14} />
                          ) : (
                            <CheckCircle size={14} />
                          )}
                          Змінити
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* --- Квитанції --- */}
          <h2 className="text-2xl font-bold text-blue-900 mb-4 border-b border-blue-100 pb-2">
            Квитанції
          </h2>
          {receipts.length === 0 ? (
            <p className="text-gray-500">Немає квитанцій</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-blue-50 text-blue-900">
                  <tr>
                    <th className="py-3 px-4">№ лічильника</th>
                    <th className="py-3 px-4">Об’єм</th>
                    <th className="py-3 px-4">% пільг</th>
                    <th className="py-3 px-4">% субсидій</th>
                    <th className="py-3 px-4">До сплати</th>
                    <th className="py-3 px-4">Статус</th>
                    <th className="py-3 px-4">Дата</th>
                    <th className="py-3 px-4">Дія</th>
                  </tr>
                </thead>
                <tbody>
                  {receipts.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b hover:bg-blue-50 transition"
                    >
                      <td className="py-3 px-4 font-semibold">
                        {r.counterNumber}
                      </td>
                      <td className="py-3 px-4">{r.volume} м³</td>
                      <td className="py-3 px-4">{r.benefitPercent || 0}%</td>
                      <td className="py-3 px-4">{r.subsidyPercent || 0}%</td>
                      <td className="py-3 px-4 font-semibold">
                        {r.totalPrice} грн
                      </td>
                      <td
                        className={`py-3 px-4 font-medium ${
                          r.status === "підтверджено"
                            ? "text-green-600"
                            : "text-gray-400"
                        }`}
                      >
                        {r.status}
                      </td>
                      <td className="py-3 px-4">{formatDate(r.createdAt)}</td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() =>
                            toggleStatus("receipts", r.id, r.status)
                          }
                          className="px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1 text-sm"
                        >
                          {r.status === "підтверджено" ? (
                            <XCircle size={14} />
                          ) : (
                            <CheckCircle size={14} />
                          )}
                          Змінити
                        </button>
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
