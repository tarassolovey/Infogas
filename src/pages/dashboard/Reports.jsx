import { useState, useEffect } from "react";
import { db, auth } from "../../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import {
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Gauge, Receipt, TrendingUp, FileSpreadsheet } from "lucide-react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function Reports() {
  const [counters, setCounters] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ["#2563eb", "#cbd5e1"];

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // --- Лічильники ---
    const countersQuery = query(
      collection(db, "counters"),
      where("userId", "==", user.uid)
    );

    const unsubscribeCounters = onSnapshot(countersQuery, (snapshot) => {
      const counterData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setCounters(counterData);
      setLoading(false);
    });

    // --- Квитанції ---
    const receiptsQuery = query(
      collection(db, "receipts"),
      where("userId", "==", user.uid)
    );

    const unsubscribeReceipts = onSnapshot(receiptsQuery, (snapshot) => {
      const receiptData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReceipts(receiptData);
      setLoading(false);
    });

    return () => {
      unsubscribeCounters();
      unsubscribeReceipts();
    };
  }, []);

  // --- Статистика ---
  const activeCounters = counters.filter((c) => c.status === "активний").length;
  const inactiveCounters = counters.length - activeCounters;
  const confirmedReceipts = receipts.filter(
    (r) => r.status === "підтверджено"
  ).length;
  const totalAmount = receipts.reduce((sum, r) => sum + (r.totalPrice || 0), 0);

  const receiptsOverTime = receipts.map((r) => ({
    date: r.createdAt?.seconds
      ? new Date(r.createdAt.seconds * 1000).toLocaleDateString("uk-UA")
      : "—",
    amount: r.totalPrice || 0,
  }));

  const countersPie = [
    { name: "Активні", value: activeCounters },
    { name: "Неактивні", value: inactiveCounters },
  ];

  const receiptsPie = [
    { name: "Підтверджені", value: confirmedReceipts },
    { name: "Інші", value: receipts.length - confirmedReceipts },
  ];

  const handleExportExcel = () => {
    const workbook = XLSX.utils.book_new();

    // === 1. Загальна статистика ===
    const summaryData = [
      ["Показник", "Значення"],
      ["Активні лічильники", `${activeCounters}/${counters.length}`],
      ["Підтверджені квитанції", `${confirmedReceipts}/${receipts.length}`],
      ["Загальна сума оплат", `${totalAmount.toLocaleString()} грн`],
      ["Дата формування", new Date().toLocaleString("uk-UA")],
    ];
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Підсумок");

    // === 2. Лічильники (повна інформація) ===
    const countersSheet = XLSX.utils.json_to_sheet(
      counters.map((c) => ({
        ID: c.id,
        Номер: c.number || "",
        Тип: c.type || "",
        "Тариф (грн/м³)": c.tariff || "",
        Пільга: c.hasBenefit ? "Так" : "Ні",
        Субсидія: c.hasSubsidy ? "Так" : "Ні",
        Статус: c.status || "",
        "Дата створення": c.createdAt?.seconds
          ? new Date(c.createdAt.seconds * 1000).toLocaleDateString("uk-UA")
          : "—",
        "Опис / Примітка": c.note || "",
      }))
    );
    XLSX.utils.book_append_sheet(workbook, countersSheet, "Лічильники");

    // === 3. Квитанції (повна інформація) ===
    const receiptsSheet = XLSX.utils.json_to_sheet(
      receipts.map((r) => ({
        ID: r.id,
        "№ лічильника": r.counterNumber || "",
        Тип: r.type || "",
        "Обʼєм (м³)": r.volume || "",
        "Пільга (%)": r.benefitPercent || 0,
        "Субсидія (%)": r.subsidyPercent || 0,
        "До сплати (грн)": r.totalPrice || 0,
        Статус: r.status || "",
        Дата: r.createdAt?.seconds
          ? new Date(r.createdAt.seconds * 1000).toLocaleDateString("uk-UA")
          : "—",
        "Коментар / Примітка": r.comment || "",
      }))
    );
    XLSX.utils.book_append_sheet(workbook, receiptsSheet, "Квитанції");

    // === Запис файлу ===
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    saveAs(
      new Blob([excelBuffer], { type: "application/octet-stream" }),
      `Звіт_${new Date().toLocaleDateString("uk-UA")}.xlsx`
    );
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen text-blue-800 text-xl font-semibold">
        Завантаження звіту...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#e0ecff] py-10 px-6">
      <div className="max-w-6xl mx-auto bg-white shadow-xl rounded-2xl p-8 border border-blue-100">
        <h1 className="text-3xl font-extrabold text-[#1e3a8a] mb-8 text-center">
          Мій звіт
        </h1>

        {/* --- Кнопки експорту --- */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-10">
          <button
            onClick={handleExportExcel}
            className="flex items-center justify-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
          >
            <FileSpreadsheet size={18} /> Експорт у Excel
          </button>
        </div>

        {/* --- Картки --- */}
        <div className="grid md:grid-cols-3 gap-6 mb-10 text-center">
          <StatCard
            icon={<Gauge className="text-blue-600" size={26} />}
            title="Лічильники"
            value={`${activeCounters}/${counters.length}`}
            sub="активних"
          />
          <StatCard
            icon={<Receipt className="text-indigo-600" size={26} />}
            title="Квитанції"
            value={`${confirmedReceipts}/${receipts.length}`}
            sub="підтверджених"
          />
          <StatCard
            icon={<TrendingUp className="text-indigo-600" size={26} />}
            title="Сума оплат"
            value={`${totalAmount.toLocaleString()} грн`}
            sub="загальна сума"
          />
        </div>

        {/* --- Графіки --- */}
        <div className="grid md:grid-cols-2 gap-10 mb-10">
          <ChartBlock title="Статус лічильників">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={countersPie} dataKey="value" outerRadius={90} label>
                  {COLORS.map((c, i) => (
                    <Cell key={i} fill={c} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartBlock>

          <ChartBlock title="Статус квитанцій">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={receiptsPie} dataKey="value" outerRadius={90} label>
                  {COLORS.map((c, i) => (
                    <Cell key={i} fill={c} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartBlock>
        </div>

        {/* --- Лінійний графік окремо на всю ширину --- */}
        <ChartBlock title="Динаміка оплат">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={receiptsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#2563eb"
                strokeWidth={2}
                name="Сума (грн)"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartBlock>
      </div>
    </div>
  );
}

// --- Компонент картки ---
function StatCard({ icon, title, value, sub }) {
  return (
    <div className="bg-slate-50 border border-blue-100 rounded-xl p-5 shadow-sm hover:shadow-md transition">
      <div className="flex justify-center mb-2">{icon}</div>
      <h3 className="text-sm uppercase text-blue-700 font-semibold tracking-wide">
        {title}
      </h3>
      <p className="text-2xl font-bold text-blue-900">{value}</p>
      <p className="text-sm text-gray-500">{sub}</p>
    </div>
  );
}

// --- Компонент для графіків ---
function ChartBlock({ title, children }) {
  return (
    <div className="bg-slate-50 border border-blue-100 rounded-xl p-5 shadow-sm hover:shadow-md transition">
      <h3 className="font-semibold text-blue-900 mb-3 text-center">{title}</h3>
      {children}
    </div>
  );
}
