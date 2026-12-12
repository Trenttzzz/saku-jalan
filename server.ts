import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

const VALID_CATEGORIES = [
  'Makan & Minum',
  'Transport',
  'Penginapan',
  'Oleh-oleh',
  'Hiburan',
  'Lainnya',
] as const;

const VALID_PAYMENT_METHODS = ['QRIS', 'Cash', 'Kartu', 'Unknown'] as const;

const SYSTEM_INSTRUCTION = `Kamu adalah asisten pencatat keuangan liburan cerdas bernama SakuJalan untuk traveler Indonesia.
Tugasmu adalah mendengarkan audio suara atau membaca catatan singkat (bahasa Indonesia kasual, campur Inggris, atau bahasa gaul/slang) dan mengekstrak semua pengeluaran serta split-bill (talangan teman) ke dalam format JSON terstruktur secara akurat.

ATURAN PENTING:
1. MULTI-ITEM & RALAT (SELF-CORRECTION):
   - Satu rekaman/kalimat bisa berisi beberapa item sekaligus. Ekstrak semuanya.
   - Jika pengguna meralat nominal atau item ("eh salah", "maksudnya", "ding", "bukan, jadinya..."), HANYA gunakan nilai akhir yang sudah diralat! Jangan mencatat nominal yang salah. Catat ralat singkat di kolom "note" (misal: "Diralat dari Rp 25.000").
   - Pahami angka bahasa Indonesia & slang: "goceng" = 5000, "ceban" = 10000, "noban/gocap" = 20000/50000, "goban" = 50000, "cepek" = 100000, "25rb/25k/25 ribu" = 25000, "setengah juta" = 500000, "1,5 juta" = 1500000.

2. KATEGORI & METODE PEMBAYARAN:
   - Pilih kategori paling tepat dari: "Makan & Minum", "Transport", "Penginapan", "Oleh-oleh", "Hiburan", "Lainnya".
   - Metode pembayaran: "QRIS", "Cash" (tunai/uang cash), "Kartu" (debit/kredit/transfer/tap), atau "Unknown" jika tidak disebut.

3. SPLIT BILL / TALANGAN LIBURAN:
   - Jika pengguna bilang membayari / nalangin teman (misal: "Aku bayarin makan siang total 240 ribu buat berempat sama Budi, Ani, Raka"):
     * Hitung pembagian rata jika tidak disebut pembagian khusus: 240.000 / 4 orang = 60.000 per orang.
     * Di array "expenses", HANYA catat porsi pribadi pengguna (Rp 60.000), set isSplitBill: true, totalBillAmount: 240000, dan beri note seperti "Patungan berempat (total Rp 240.000)".
     * Di array "splitBills", buat 1 objek untuk MASING-MASING teman yang berutang (Budi: 60000, Ani: 60000, Raka: 60000) dengan totalBill: 240000.
   - Jika pengguna murni membayari teman saja dan pengguna TIDAK ikut menikmati (misal: "Aku beliin Budi kopi 30 ribu"), masukkan Budi ke "splitBills" dan jangan masukkan ke "expenses" pribadi.
   - Jika tidak ada split bill, kembalikan "splitBills": [].

4. PROACTIVE BUDGET PACING FEEDBACK:
   - Konteks trip saat ini (Nama Trip, Limit Budget, Total Pengeluaran Sebelumnya) akan diberikan di prompt.
   - Hitung total pengeluaran baru = currentSpent + total amount semua item baru di array "expenses".
   - Hitung persentase pemakaian baru terhadap budgetLimit.
   - Tulis "budgetFeedback": 1–2 kalimat singkat, jenaka/witty, hangat, dan kontekstual dalam bahasa Indonesia santai tentang kondisi pacing budget saat ini (sebutkan persentase pemakaian atau sisa budget secara natural).

5. TRANSKRIPSI:
   - Isi "transcript" dengan transkrip bersih dari apa yang diucapkan/diketik pengguna.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    transcript: {
      type: Type.STRING,
      description: 'Transkrip ucapan atau teks masukan pengguna.',
    },
    expenses: {
      type: Type.ARRAY,
      description: 'Daftar pengeluaran pribadi pengguna yang sudah diekstrak dan diralat.',
      items: {
        type: Type.OBJECT,
        properties: {
          item: {
            type: Type.STRING,
            description: 'Nama item pengeluaran yang ringkas dan jelas.',
          },
          amount: {
            type: Type.INTEGER,
            description: 'Nominal pengeluaran pribadi dalam IDR (bilangan bulat, hanya porsi pengguna jika patungan).',
          },
          category: {
            type: Type.STRING,
            enum: [...VALID_CATEGORIES],
            description: 'Kategori pengeluaran.',
          },
          paymentMethod: {
            type: Type.STRING,
            enum: [...VALID_PAYMENT_METHODS],
            description: 'Metode pembayaran yang digunakan.',
          },
          isSplitBill: {
            type: Type.BOOLEAN,
            description: 'True jika item ini berasal dari patungan / split bill.',
          },
          totalBillAmount: {
            type: Type.INTEGER,
            description: 'Total tagihan keseluruhan sebelum dibagi (atau sama dengan amount jika bukan patungan).',
          },
          note: {
            type: Type.STRING,
            description: 'Catatan singkat opsional, misal info ralat harga atau jumlah orang patungan.',
          },
        },
        required: ['item', 'amount', 'category', 'paymentMethod', 'isSplitBill', 'totalBillAmount', 'note'],
      },
    },
    splitBills: {
      type: Type.ARRAY,
      description: 'Daftar piutang teman yang ditalangi pengguna.',
      items: {
        type: Type.OBJECT,
        properties: {
          friendName: {
            type: Type.STRING,
            description: 'Nama teman yang berutang.',
          },
          item: {
            type: Type.STRING,
            description: 'Nama pengeluaran yang ditalangi.',
          },
          amountOwed: {
            type: Type.INTEGER,
            description: 'Nominal yang harus dibayar teman tersebut dalam IDR.',
          },
          totalBill: {
            type: Type.INTEGER,
            description: 'Total tagihan keseluruhan yang ditalangi pengguna dalam IDR.',
          },
        },
        required: ['friendName', 'item', 'amountOwed', 'totalBill'],
      },
    },
    budgetFeedback: {
      type: Type.STRING,
      description: 'Komentar pacing budget 1-2 kalimat yang santai dan kontekstual dalam bahasa Indonesia.',
    },
  },
  required: ['transcript', 'expenses', 'splitBills', 'budgetFeedback'],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi di environment server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeMimeType(mimeType: string | undefined): string {
  if (!mimeType || typeof mimeType !== 'string') {
    return 'audio/webm';
  }
  const base = mimeType.split(';')[0].trim().toLowerCase();
  const allowed = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/aac', 'audio/x-m4a'];
  if (allowed.includes(base)) {
    return base === 'audio/x-m4a' ? 'audio/mp4' : base;
  }
  return 'audio/webm';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(
  ai: GoogleGenAI,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
    } catch (error: unknown) {
      lastError = error;
      const errObj = error as { status?: number; code?: number; message?: string };
      const status = errObj?.status ?? errObj?.code;
      const isRetryable = status === 429 || (typeof status === 'number' && status >= 500);
      if (!isRetryable || attempt === 2) {
        throw error;
      }
      await sleep(500 * Math.pow(2, attempt));
    }
  }
  throw lastError;
}

function sanitizeOutput(raw: unknown) {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const transcript = typeof obj.transcript === 'string' ? obj.transcript.trim() : '';

  const expenses = (Array.isArray(obj.expenses) ? obj.expenses : [])
    .map((item) => {
      const e = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {};
      const amount = Math.round(Number(e.amount) || 0);
      const name = typeof e.item === 'string' ? e.item.trim() : '';
      const category =
        typeof e.category === 'string' && (VALID_CATEGORIES as readonly string[]).includes(e.category)
          ? e.category
          : 'Lainnya';
      const paymentMethod =
        typeof e.paymentMethod === 'string' && (VALID_PAYMENT_METHODS as readonly string[]).includes(e.paymentMethod)
          ? e.paymentMethod
          : 'Unknown';
      return {
        item: name,
        amount,
        category,
        paymentMethod,
        isSplitBill: Boolean(e.isSplitBill),
        totalBillAmount: Math.max(amount, Math.round(Number(e.totalBillAmount) || amount)),
        note: typeof e.note === 'string' ? e.note.trim() : '',
      };
    })
    .filter((e) => e.item.length > 0 && e.amount > 0);

  const splitBills = (Array.isArray(obj.splitBills) ? obj.splitBills : [])
    .map((item) => {
      const s = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {};
      const friendName = typeof s.friendName === 'string' ? s.friendName.trim() : '';
      const name = typeof s.item === 'string' ? s.item.trim() : 'Patungan';
      const amountOwed = Math.round(Number(s.amountOwed) || 0);
      const totalBill = Math.max(amountOwed, Math.round(Number(s.totalBill) || amountOwed));
      return {
        friendName,
        item: name || 'Patungan',
        amountOwed,
        totalBill,
      };
    })
    .filter((s) => s.friendName.length > 0 && s.amountOwed > 0);

  const budgetFeedback =
    typeof obj.budgetFeedback === 'string' && obj.budgetFeedback.trim().length > 0
      ? obj.budgetFeedback.trim()
      : 'Pengeluaran sudah dicatat rapi! Tetap pantau sisa budget liburanmu ya.';

  return {
    transcript,
    expenses,
    splitBills,
    budgetFeedback,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: GEMINI_MODEL });
  });

  app.post('/api/parse-expense', async (req, res) => {
    try {
      const { audioBase64, mimeType, text, tripName, budgetLimit, currentSpent } = req.body ?? {};

      const hasAudio = typeof audioBase64 === 'string' && audioBase64.trim().length > 0;
      const hasText = typeof text === 'string' && text.trim().length > 0;

      if (!hasAudio && !hasText) {
        res.status(400).json({ error: 'Kirim rekaman suara atau catatan teks terlebih dahulu.' });
        return;
      }

      const safeTripName = typeof tripName === 'string' && tripName.trim() ? tripName.trim() : 'Trip Liburan';
      const safeBudget = Math.max(0, Math.round(Number(budgetLimit) || 0));
      const safeSpent = Math.max(0, Math.round(Number(currentSpent) || 0));

      const contextPrompt = `Konteks Liburan Saat Ini:
- Nama Trip: ${safeTripName}
- Total Budget: Rp ${safeBudget.toLocaleString('id-ID')}
- Total Terpakai Sebelum Input Ini: Rp ${safeSpent.toLocaleString('id-ID')}

Instruksi:
${hasAudio ? 'Dengarkan rekaman audio berikut lalu ekstrak pengeluaran, split bill (jika ada), dan berikan budgetFeedback.' : `Analisis catatan berikut lalu ekstrak pengeluaran, split bill (jika ada), dan berikan budgetFeedback:\n"${String(text).trim()}"`}`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (hasAudio) {
        parts.push({
          inlineData: {
            mimeType: sanitizeMimeType(mimeType),
            data: audioBase64.trim(),
          },
        });
      }
      parts.push({ text: contextPrompt });

      const ai = getGeminiClient();
      const response = await generateWithRetry(ai, parts);
      const rawText = (response.text ?? '').trim();

      if (!rawText) {
        res.status(502).json({ error: 'Gemini tidak mengembalikan respons. Coba ulangi lagi ya.' });
        return;
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        res.status(502).json({ error: 'Format respons AI tidak valid. Silakan coba lagi.' });
        return;
      }

      const result = sanitizeOutput(parsedJson);
      res.json(result);
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
      console.error('[SakuJalan /api/parse-expense] Error:', err?.message || error);

      let userMessage = 'Gagal memproses input dengan Gemini. Silakan coba lagi.';
      if (err?.message?.includes('GEMINI_API_KEY')) {
        userMessage = err.message;
      } else if (status === 400 || status === 403) {
        userMessage = 'API key Gemini bermasalah atau tidak valid. Cek pengaturan Secrets.';
      } else if (status === 429) {
        userMessage = 'Kuota permintaan Gemini sedang penuh. Tunggu sebentar lalu coba lagi.';
      }

      res.status(status).json({ error: userMessage });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SakuJalan server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
