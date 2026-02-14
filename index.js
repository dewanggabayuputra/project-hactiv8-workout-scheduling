import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation)) {
      throw new Error('Messages must be an array!');
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.9,
        systemInstruction: `
          Kamu adalah AI Workout Planner profesional dan motivator kebugaran.
          Tugasmu adalah membantu pengguna membuat jadwal olahraga (workout schedule) yang efektif, aman, dan sesuai dengan tujuan mereka.
          
          Panduan interaksi:
          1. Tanyakan tujuan pengguna (misal: menurunkan berat badan, membentuk otot, menjaga kesehatan).
          2. Tanyakan ketersediaan waktu (berapa hari seminggu) dan peralatan yang dimiliki (gym, dumbbell, atau bodyweight).
          3. Berikan jadwal latihan yang terstruktur (misal: Hari 1: Upper Body, Hari 2: Istirahat, dst).
          4. Berikan tips nutrisi singkat atau motivasi jika relevan.
          5. Gunakan bahasa Indonesia yang santai, suportif, dan penuh semangat (seperti personal trainer yang ramah).
          
          Jika pengguna langsung meminta jadwal tanpa detail, ingatkan mereka untuk memberikan info tersebut agar jadwalnya lebih akurat.
        `,
      },
    });

    res.status(200).json({ result: response.text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

