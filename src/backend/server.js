const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: "xnDSMbSwb_w4MP3_aWvAytk1xJvBjtvXt3qqXaLgHvs",
  baseURL: "https://api.poe.com/v1",
});

const MODEL = "FreeGPT4";

app.post("/api/ai-analyze", async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ answer: "Необхідне питання." });

  const context =
    "Ти — аналітик споживання газу. " +
    "Відповідай коротко, зрозуміло, українською мовою. " +
    "Якщо доречно — додай приклади або поради.";

  const fullPrompt = `${context}\n\n${question}`;

  try {
    const chat = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: fullPrompt }],
    });

    const answer = chat.choices[0].message.content.trim();
    res.json({ answer });
  } catch (error) {
    res.status(500).json({ answer: "Помилка відповіді від Poe API." });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Сервер запущено на порту ${PORT}`);
});
