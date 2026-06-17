import express from "express";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";

const app = express();

app.use(cors());
app.use(express.json({ limit: "25mb" }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.get("/", (req, res) => {
  res.send("EcoClean AI Server работает");
});

app.post("/check-cleaning", async (req, res) => {
  try {
    const { beforeImageBase64, afterImageBase64, taskName } = req.body;

    if (!beforeImageBase64 || !afterImageBase64) {
      return res.status(400).json({
        approved: false,
        reason: "Не хватает фото ДО или ПОСЛЕ"
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash"
    });

    const prompt = `
Ты проверяешь экологическое задание в приложении EcoClean.

Задание: ${taskName || "экологическая уборка"}

Есть два фото:
1. Фото ДО
2. Фото ПОСЛЕ

Проверь:
- стало ли место заметно чище;
- соответствует ли результат экологическому заданию;
- не выглядят ли фото одинаковыми;
- есть ли реальное улучшение.

Ответь строго JSON без лишнего текста:
{
  "approved": true или false,
  "reason": "короткая причина на русском"
}
`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/png",
          data: beforeImageBase64
        }
      },
      {
        inlineData: {
          mimeType: "image/png",
          data: afterImageBase64
        }
      }
    ]);

    const response = await result.response;
    const text = response.text();

    console.log("Gemini ответ:", text);

    let json;

    try {
      const cleanText = text
        .replace("```json", "")
        .replace("```", "")
        .trim();

      json = JSON.parse(cleanText);
    } catch (error) {
      json = {
        approved: false,
        reason: "ИИ не смог корректно обработать фото"
      };
    }

    res.json(json);

  } catch (error) {
    console.error("Ошибка Gemini:", error);

    res.status(500).json({
      approved: false,
      reason: "Ошибка сервера или Gemini"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("EcoClean AI Server запущен на порту " + PORT);
});