import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import AdminHeader from "../components/AdminHeader";
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  AreaChart,
  Area,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Users, Gauge, Receipt, TrendingUp } from "lucide-react";

export default function AdminPageStatistics() {
  const [users, setUsers] = useState([]);
  const [counters, setCounters] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const COLORS = ["#2563eb", "#94a3b8", "#22c55e", "#ef4444"];

  useEffect(() => {
    const loadAll = async () => {
      const usersSnap = await getDocs(collection(db, "users"));
      const countersSnap = await getDocs(collection(db, "counters"));
      const receiptsSnap = await getDocs(collection(db, "receipts"));
      setUsers(usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setCounters(countersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setReceipts(receiptsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    loadAll();
  }, []);

  // --- Метрики ---
  const totalUsers = users.length;
  const activeCounters = counters.filter((c) => c.status === "активний").length;
  const inactiveCounters = counters.length - activeCounters;
  const confirmedReceipts = receipts.filter((r) => r.status === "підтверджено").length;
  const pendingReceipts = receipts.length - confirmedReceipts;
  const totalAmount = receipts.reduce((sum, r) => sum + (r.totalPrice || 0), 0);

  // --- Дані для діаграм ---
  const counterPie = [
    { name: "Активні", value: activeCounters },
    { name: "Неактивні", value: inactiveCounters },
  ];

  const receiptPie = [
    { name: "Підтверджені", value: confirmedReceipts },
    { name: "Інші", value: pendingReceipts },
  ];

  const receiptsOverTime = receipts.map((r) => {
    const date = r.createdAt?.toDate
      ? r.createdAt.toDate().toLocaleDateString("uk-UA")
      : "невідомо";
    return { date, amount: r.totalPrice || 0 };
  });

  const topUsers = users.map((u) => {
    const userReceipts = receipts.filter((r) => r.userId === u.id);
    const total = userReceipts.reduce((s, r) => s + (r.totalPrice || 0), 0);
    return { name: u.fullName || "Без імені", sum: total };
  }).sort((a, b) => b.sum - a.sum).slice(0, 5);

  if (loading)
    return (
      <>
        <AdminHeader />
        <div className="flex items-center justify-center min-h-screen text-blue-800 text-xl font-semibold">
          Завантаження статистики...
        </div>
      </>
    );

  return (
    <>
      <AdminHeader />
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 py-10 px-6">
        <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-lg border border-blue-100 p-8">
          <h1 className="text-3xl font-extrabold text-blue-900 mb-8 text-center">
            Загальна статистика системи
          </h1>

          {/* --- Загальні картки --- */}
          <div className="grid md:grid-cols-4 gap-6 mb-10">
            <StatCard
              icon={<Users className="text-blue-600" size={28} />}
              title="Користувачі"
              value={totalUsers}
              sub="в системі"
            />
            <StatCard
              icon={<Gauge className="text-green-600" size={28} />}
              title="Активні лічильники"
              value={`${activeCounters}/${counters.length}`}
              sub="активних з усіх"
            />
            <StatCard
              icon={<Receipt className="text-indigo-600" size={28} />}
              title="Квитанції"
              value={`${confirmedReceipts}/${receipts.length}`}
              sub="підтверджених"
            />
            <StatCard
              icon={<TrendingUp className="text-rose-600" size={28} />}
              title="Сума оплат"
              value={`${totalAmount.toLocaleString()} грн`}
              sub="загальна сума"
            />
          </div>

          {/* --- Графіки --- */}
          <div className="grid lg:grid-cols-2 gap-10">
            {/* Лічильники */}
            <ChartBlock title="Статус лічильників">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={counterPie} dataKey="value" outerRadius={90} label>
                    {COLORS.map((c, i) => (
                      <Cell key={i} fill={c} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartBlock>

            {/* Квитанції */}
            <ChartBlock title="Статус квитанцій">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={receiptPie} dataKey="value" outerRadius={90} label>
                    {COLORS.map((c, i) => (
                      <Cell key={i} fill={c} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartBlock>

            {/* Сума квитанцій по датах */}
            <ChartBlock title="Динаміка оплат">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={receiptsOverTime}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#2563eb"
                    fillOpacity={1}
                    fill="url(#colorAmount)"
                    name="Сума (грн)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartBlock>

            {/* Топ користувачів за сумою */}
            <ChartBlock title="Топ користувачів за оплатами">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topUsers}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="sum" fill="#22c55e" name="Сума (грн)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartBlock>
          </div>
        </div>
      </div>
    </>
  );
}

// --- Маленький компонент картки статистики ---
function StatCard({ icon, title, value, sub }) {
  return (
    <div className="bg-slate-50 border border-blue-100 rounded-xl p-5 shadow-sm hover:shadow-md transition text-center">
      <div className="flex justify-center mb-3">{icon}</div>
      <h3 className="text-sm uppercase text-blue-700 font-semibold tracking-wide">
        {title}
      </h3>
      <p className="text-2xl font-bold text-blue-900">{value}</p>
      <p className="text-sm text-gray-500">{sub}</p>
    </div>
  );
}

// --- Блок для графіка ---
function ChartBlock({ title, children }) {
  return (
    <div className="bg-slate-50 border border-blue-100 rounded-xl p-5 shadow-sm hover:shadow-md transition">
      <h3 className="font-semibold text-blue-900 mb-3 text-center">{title}</h3>
      {children}
    </div>
  );
}
