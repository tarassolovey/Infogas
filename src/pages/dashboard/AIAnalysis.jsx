import { useState, useEffect } from "react";
import { db, auth } from "../../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Loader2, Brain, MessageSquare } from "lucide-react";

export default function AIAnalysis() {
  const [receipts, setReceipts] = useState([]);
  const [counters, setCounters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const questions = [
    "Який середній обсяг споживання газу за останній місяць?",
    "Як змінилося споживання газу порівняно з попереднім місяцем?",
    "Чи перевищую я середнє споживання серед користувачів?",
    "Як мені оптимізувати використання газу вдома?",
    "Чи вигідно мені перейти на інший тариф?",
    "Який прогноз споживання газу на наступний місяць?",
    "Як пільги або субсидії впливають на мої витрати?",
    "Які фактори найбільше впливають на моє споживання газу?",
    "Як зменшити рахунок без втрати комфорту?",
    "Які поради з енергоефективності ви можете надати мені?",
    "Чи є сезонні коливання у моєму споживанні газу?",
    "Який період року є найбільш витратним для мене?",
    "Як встановлення лічильника з дистанційною передачею даних може допомогти мені економити?",
    "Які прилади у домі споживають найбільше газу і як це контролювати?",
    "Як зміна температури опалення впливає на мій місячний рахунок?",
    "Які інноваційні технології можуть допомогти зменшити споживання газу?",
  ];

  useEffect(() => {
    const loadUserData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const countersQuery = query(
        collection(db, "counters"),
        where("userId", "==", user.uid)
      );
      const receiptsQuery = query(
        collection(db, "receipts"),
        where("userId", "==", user.uid)
      );

      const [countersSnap, receiptsSnap] = await Promise.all([
        getDocs(countersQuery),
        getDocs(receiptsQuery),
      ]);

      setCounters(countersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setReceipts(receiptsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };

    loadUserData();
  }, []);

  // --- Обчислення базових метрик ---
  const totalVolume = receipts.reduce((sum, r) => sum + (r.volume || 0), 0);
  const totalPrice = receipts.reduce((sum, r) => sum + (r.totalPrice || 0), 0);
  const avgVolume = receipts.length
    ? (totalVolume / receipts.length).toFixed(1)
    : 0;
  const activeCounters = counters.filter((c) => c.status === "активний").length;

  // --- Обробка запиту до ШІ ---
  const handleAsk = async (question) => {
    setSelectedQuestion(question);
    setAnswer("");
    setLoading(true);

    try {
      const user = auth.currentUser;
      const userInfo = `
Ім'я користувача: ${user?.displayName || "невідомо"}.
Email: ${user?.email || "невідомо"}.
Адреса: ${counters[0]?.address || "не вказано"}.
Номер телефону: ${user?.phoneNumber || "не вказано"}.
`;

      const counterDetails = counters
        .map(
          (c, i) => `
Лічильник ${i + 1}:
- Номер: ${c.number || "невідомо"}
- Статус: ${c.status || "невідомо"}
- Тип: ${c.type || "невідомо"}
- Тариф: ${c.tariff || "невідомо"} грн/м³
- Адреса: ${c.address || "невідомо"}
- Має пільгу: ${c.hasBenefit ? "так" : "ні"}
- Має субсидію: ${c.hasSubsidy ? "так" : "ні"}
`
        )
        .join("\n");

      const recentReceipt = receipts[receipts.length - 1];
      const receiptInfo = recentReceipt
        ? `
Остання квитанція:
- Обсяг: ${recentReceipt.volume} м³
- Сума: ${recentReceipt.totalPrice} грн
- Тип: ${recentReceipt.type || "невідомо"}
- Статус: ${recentReceipt.status || "невідомо"}
- Дата створення: ${new Date(
            recentReceipt.createdAt?.seconds * 1000
          ).toLocaleDateString("uk-UA")}
`
        : "Немає квитанцій.";

      const metrics = `
Користувач має ${counters.length} лічильників (${activeCounters} активні).
Загальна кількість квитанцій: ${receipts.length}.
Загальний обсяг споживання газу: ${totalVolume} м³.
Загальна сума оплат: ${totalPrice.toLocaleString()} грн.
Середнє споживання на квитанцію: ${avgVolume} м³.
`;

      const userContext = `
${userInfo}
${metrics}
${counterDetails}
${receiptInfo}
`;

      const fullPrompt = `
Ти — аналітик енергоспоживання. 
На основі наведених даних про користувача, лічильники та квитанції
проведи короткий, але інформативний аналіз споживання газу.
Зроби висновки щодо динаміки, можливих перевитрат, впливу тарифів,
наявності пільг і потенційних способів оптимізації.

${userContext}

Питання: ${question}
`;

      const res = await fetch("http://localhost:5000/api/ai-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: fullPrompt }),
      });

      const data = await res.json();
      setAnswer(data.answer || "Не вдалося отримати відповідь від ШІ.");
    } catch (err) {
      setAnswer("Сталася помилка при зверненні до ШІ.");
    } finally {
      setLoading(false);
    }
  };
  const formatAIResponse = (text) => {
    if (!text) return "";

    let formatted = text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1");

    formatted = formatted.replace(
      /(\d+(?:[.,]\d+)?)/g,
      '<span style="color:#2563eb; font-weight:600;">$1</span>'
    );
    formatted = formatted.replace(/\n/g, "<br>");

    return formatted.trim();
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#e0ecff] py-10 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-lg border border-blue-100 p-8">
        <h1 className="text-3xl font-extrabold text-[#1e3a8a] mb-6 text-center flex items-center justify-center gap-2">
          <Brain size={30} /> AI Аналіз споживання газу
        </h1>

        <p className="text-gray-600 text-center mb-10">
          Оберіть питання, щоб отримати персоналізовану аналітику на основі
          ваших даних.
        </p>

        {/* Питання */}
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {questions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleAsk(q)}
              disabled={loading && selectedQuestion !== q}
              className={`p-4 text-left rounded-xl border transition shadow-sm hover:shadow-md ${
                selectedQuestion === q
                  ? "bg-[#1e3a8a] text-white border-[#1e3a8a]"
                  : "bg-slate-50 hover:bg-blue-50 border-blue-100"
              } ${
                loading && selectedQuestion !== q
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              <MessageSquare
                className="inline-block mr-2 text-[#2563eb]"
                size={18}
              />
              {q}
            </button>
          ))}
        </div>

        <div className="bg-slate-50 border border-blue-100 rounded-xl p-6 shadow-inner">
          {loading ? (
            <div className="flex justify-center items-center text-blue-700 gap-3">
              <Loader2 className="animate-spin" /> Обробка запиту ШІ...
            </div>
          ) : answer ? (
            <div
              className="text-gray-800 whitespace-pre-wrap break-words leading-relaxed"
              style={{ maxHeight: "none" }}
              dangerouslySetInnerHTML={{
                __html: formatAIResponse(answer),
              }}
            />
          ) : (
            <p className="text-gray-500 text-center">
              Оберіть питання для аналізу.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
