import React from "react";

export default function Documents() {
  const branches = [
    { name: "Кропивницька філія", url: "https://kr.grmu.com.ua/" },
    { name: "Дніпровська філія", url: "https://dp.grmu.com.ua/" },
    { name: "Харківська філія", url: "https://kh.grmu.com.ua/" },
    { name: "Харківська міська філія", url: "https://khm.grmu.com.ua/" },
    { name: "Криворізька філія", url: "https://krr.grmu.com.ua/" },
    { name: "Київська філія", url: "https://kv.grmu.com.ua/" },
    { name: "Житомирська філія", url: "https://zt.grmu.com.ua/" },
    { name: "Львівська філія", url: "https://lv.grmu.com.ua/" },
    { name: "Сумська філія", url: "https://sm.grmu.com.ua/" },
    { name: "Вінницька філія", url: "https://vn.grmu.com.ua/" },
    { name: "Дніпропетровська філія", url: "https://dnp.grmu.com.ua/" },
    { name: "Хмельницька філія", url: "https://khmn.grmu.com.ua/" },
    { name: "Івано-Франківська філія", url: "https://ivf.grmu.com.ua/" },
    { name: "Миколаївська філія", url: "https://mk.grmu.com.ua/" },
    { name: "Черкаська філія", url: "https://ck.grmu.com.ua/" },
    { name: "Волинська філія", url: "https://vl.grmu.com.ua/" },
    { name: "Чернігівська філія", url: "https://cn.grmu.com.ua/" },
    { name: "Закарпатська філія", url: "https://zk.grmu.com.ua/" },
    { name: "Рівненська філія", url: "https://rv.grmu.com.ua/" },
    { name: "Чернівецька філія", url: "https://cv.grmu.com.ua/" },
    { name: "Тернопільська філія", url: "https://te.grmu.com.ua/" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#e0ecff] py-12 px-6">
      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-2xl p-10 border border-blue-100">
        <div className="text-gray-800 leading-relaxed space-y-6">
          <p className="text-justify">
            <strong className="text-[#1e3a8a]">Шановний споживачу!</strong><br />
            Інформуємо Вас, що згідно зі статтею 19 Закону України
            «Про житлово-комунальні послуги», наказом Міністерства енергетики України
            від 29 вересня 2023 року №292, затверджено Порядок технічного
            обслуговування внутрішньобудинкових систем газопостачання у багатоквартирному
            будинку.
          </p>

          <p>
            Всі споживачі, які:
            <br />• мають газові мережі спільної власності;
            <br />• не мали до 07.12.2023 року існуючих договорів на технічне
            обслуговування;
            <br />• не подали Заяву про укладення договору;
            <br />• не повідомили Оператора ГРМ про укладення договору з іншим суб’єктом —
            <br />вважаються такими, що приєдналися до умов Типового договору.
          </p>

          <h2 className="text-2xl font-semibold text-[#1e3a8a] mt-10">
            Деталі технічного обслуговування:
          </h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>обов’язки замовників та виконавців робіт;</li>
            <li>перелік робіт, які виконуються та не виконуються;</li>
            <li>періодичність робіт;</li>
            <li>перелік необхідних документів.</li>
          </ul>

          <p>
            Деталі доступні на офіційному сайті{" "}
            <a
              href="https://grmu.com.ua/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2563eb] font-medium underline hover:text-blue-600"
            >
              grmu.com.ua
            </a>
          </p>

          <h2 className="text-2xl font-semibold text-[#1e3a8a] mt-10">
            Перелік філій ТОВ «Газорозподільні мережі України»:
          </h2>
          <div className="grid md:grid-cols-2 gap-3 text-blue-800">
            {branches.map((branch, i) => (
              <a
                key={i}
                href={branch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-blue-50 hover:bg-blue-100 transition rounded-lg py-2 px-3 border border-blue-100"
              >
                <span className="font-medium">{branch.name}</span>
                <div className="text-sm text-blue-700">{branch.url}</div>
              </a>
            ))}
          </div>

          <h2 className="text-2xl font-semibold text-[#1e3a8a] mt-10">
            Способи оплати:
          </h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>
              Особистий кабінет —{" "}
              <a
                href="https://my.grmu.com.ua"
                className="text-blue-600 underline"
              >
                my.grmu.com.ua
              </a>
            </li>
            <li>Відділення Укрпошти</li>
            <li>Банки і мобільні застосунки (Приват24, Ощад)</li>
            <li>Термінали EasyPay</li>
          </ul>

          <p className="mt-8 text-justify">
            Увага! Інформація періодично оновлюється у процесі проведення
            технічного обслуговування.
          </p>

          <p className="mt-2 italic text-gray-600">
            Дані, що стосуються об’єктів критичної інфраструктури, подаються
            згідно з постановою НКРЕКП від 26.03.2022 №349.
          </p>

          <div className="border-t border-blue-200 mt-10 pt-6">
            <h3 className="text-lg font-semibold text-[#1e3a8a] mb-2">
              Важлива інформація
            </h3>
            <p className="text-gray-700">
              Щиро вдячні вам за своєчасну оплату – разом ми забезпечуємо
              надійність і безпеку газорозподілу!
            </p>
          </div>

          <div className="text-center mt-10">
            <a
              href="https://grmu.com.ua/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] text-white font-semibold px-8 py-3 rounded-full shadow-md hover:scale-105 transition-transform duration-300"
            >
              Перейти на сайт GRMU
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
