import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini AI SDK
  const apiKey = process.env.GEMINI_API_KEY || '';
  const ai = new GoogleGenAI({ apiKey });

  // API endpoint for AI Consultant ARKAS
  app.post('/api/ai-advisor', async (req, res) => {
    try {
      const { prompt, schoolData, rkasSummary } = req.body;

      if (!apiKey) {
        return res.status(500).json({ 
          error: 'GEMINI_API_KEY tidak dikonfigurasi di environment. Harap tambahkan API key.' 
        });
      }

      const systemInstruction = `Anda adalah seorang Konsultan Ahli Keuangan Sekolah, Perencanaan ARKAS, dan Pengelolaan Dapodik di bawah Kementerian Pendidikan Dasar dan Menengah Republik Indonesia. 
Berikan analisis yang profesional, solutif, akurat, dan sesuai dengan regulasi BOSP serta Rapor Pendidikan.
Gunakan bahasa Indonesia yang baik, terstruktur, dan ramah.`;

      const userMessage = `Data Sekolah:
- Nama: ${schoolData?.namaSekolah} (NPSN: ${schoolData?.npsn})
- Jumlah Siswa: ${schoolData?.jumlahSiswa}
- Pagu BOSP: Rp ${schoolData?.paguBosp?.toLocaleString('id-ID')}
- Rapor Pendidikan: Literasi (${schoolData?.raporPendidikan?.literasi}), Numerasi (${schoolData?.raporPendidikan?.numerasi}), Karakter (${schoolData?.raporPendidikan?.karakter})

Ringkasan RKAS:
${JSON.stringify(rkasSummary, null, 2)}

Pertanyaan/Permintaan Pengguna: "${prompt}"`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [userMessage],
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ answer: response.text });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || 'Terjadi kesalahan saat memproses permintaan AI.' });
    }
  });

  // Create Vite server in middleware mode
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`ARKAS Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
