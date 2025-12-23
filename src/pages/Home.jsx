import React from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  FileSpreadsheet,
  BarChart3,
  UserCircle,
  FileText,
  Globe,
  LineChart,
  ArrowRightCircle,
} from "lucide-react";

export default function Home() {
  return (
    <div className="bg-[#f4f7ff] text-[#1b2b4b] font-sans">
<section className="py-20 px-6 text-center flex justify-center">
  <div className="relative rounded-3xl overflow-hidden shadow-2xl max-w-3xl w-full">
    {/* Анімований фон тільки всередині блоку */}
    <div className="absolute inset-0 bg-[linear-gradient(120deg,#1e3a8a,#2563eb,#1e40af,#60a5fa)] bg-[length:300%_300%] animate-flow"></div>
    <div className="absolute inset-0 bg-black/10 backdrop-blur-sm"></div>

    {/* Контент */}
    <div className="relative z-10 text-white py-16 px-8">
      <h1 className="text-5xl font-extrabold leading-tight mb-4 drop-shadow-xl">
        InfoGas
      </h1>
      <p className="text-xl font-medium mb-6 text-blue-100">
        Інтелектуальний помічник для системи{" "}
        <a
          href="https://grmu.com.ua"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-blue-200 hover:text-blue-200 transition"
        >
          grmu.com.ua
        </a>
      </p>
      <Link
        to="/login"
        className="inline-block bg-white text-[#1e3a8a] font-semibold px-10 py-4 rounded-full shadow-lg hover:bg-blue-50 hover:scale-105 transition-transform duration-300"
      >
        Перейти до системи
      </Link>
    </div>
  </div>
</section>

      {/* MAIN FEATURES */}
      <section className="py-20 px-6 md:px-20 text-center bg-white">
        <h2 className="text-3xl font-bold mb-4 text-[#1e3a8a]">
          Основні можливості InfoGas
        </h2>
        <div className="grid md:grid-cols-3 gap-10 mt-10">
          {[
            {
              icon: <UserCircle size={38} />,
              title: "Профіль користувача",
              text: "Введіть свої дані, переглядайте історію показників та керуйте обліковими записами в одному місці.",
            },
            {
              icon: <FileSpreadsheet size={38} />,
              title: "Перегляд звітів",
              text: "Динамічний доступ до місячних і річних звітів — у вигляді таблиць, діаграм і графіків.",
            },
            {
              icon: <BarChart3 size={38} />,
              title: "Формування звітів",
              text: "Автоматичне створення документів у форматах PDF або Excel для подальшої подачі до компаній чи установ.",
            },
            {
              icon: <FileText size={38} />,
              title: "Документація",
              text: "Переглядайте офіційні довідки, технічні інструкції та нормативні документи безпосередньо на сайті.",
            },
            {
              icon: <Brain size={38} />,
              title: "AI-аналізатор",
              text: "Отримуйте розумні висновки та прогнози від штучного інтелекту на основі ваших показників.",
            },
            {
              icon: <LineChart size={38} />,
              title: "Динамічна аналітика",
              text: "Візуалізація змін у споживанні газу, прогнозування пікових періодів і оптимізація витрат.",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="bg-[#f8faff] border border-blue-100 rounded-2xl shadow-md p-8 text-center hover:shadow-xl hover:scale-[1.03] transition duration-300"
            >
              <div className="flex justify-center mb-4 text-[#2563eb]">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-[#1e3a8a]">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>
      {/* LINK TO GRMU */}
      <section className="py-16 px-8 md:px-20 bg-white text-center">
        <h2 className="text-2xl font-bold mb-4 text-[#1e3a8a]">
          Партнерський ресурс —{" "}
          <a
            href="https://grmu.com.ua"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            grmu.com.ua
          </a>
        </h2>
        <p className="max-w-2xl mx-auto text-gray-600 mb-8">
          InfoGas інтегрується з офіційним порталом{" "}
          <strong>ГРМУ</strong>, забезпечуючи швидкий обмін даними та
          розширені можливості для аналітики, звітності та моніторингу
          показників газопостачання.
        </p>
        <a
          href="https://grmu.com.ua"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#2563eb] text-white px-8 py-4 rounded-full font-semibold shadow-md hover:bg-[#1e3a8a] transition"
        >
          Відвідати GRMU <ArrowRightCircle />
        </a>
      </section>
    </div>
  );
}
