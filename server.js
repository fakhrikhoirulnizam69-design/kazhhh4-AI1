import express from "express";
import multer from "multer";
import OpenAI, { toFile } from "openai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    cb(allowed.includes(file.mimetype) ? null : new Error("Format gambar harus PNG, JPG, atau WEBP."), allowed.includes(file.mimetype));
  }
});
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => res.json({ ok: true, configured: Boolean(process.env.OPENAI_API_KEY) }));

app.post("/api/chat", upload.single("image"), async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "API key belum dipasang di file .env pada server." });
    const message = String(req.body.message || "").trim();
    if (!message && !req.file) return res.status(400).json({ error: "Pesan atau gambar diperlukan." });

    // Jika user meminta membuat gambar, gunakan Images API.
    const wantsImage = /\b(buatkan gambar|buat gambar|generate image|gambar baru|ilustrasi)\b/i.test(message);
    if (wantsImage && !req.file) {
      const result = await client.images.generate({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-flare",
        prompt: message,
        size: "1024x1024"
      });
      return res.json({ reply: "Gambar berhasil dibuat.", image: result.data?.[0]?.b64_json });
    }

    // Jika ada gambar dan permintaan mengandung instruksi edit, gunakan Images Edit API.
    const wantsEdit = Boolean(req.file) && /\b(edit|ubah|ganti|hapus|tambahkan|buat jadi|perbaiki|tingkatkan|ubah latar|background)\b/i.test(message);
    if (wantsEdit) {
      const result = await client.images.edit({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-sunburst",
        image: await toFile(req.file.buffer, req.file.originalname || "upload.png"),
        prompt: message || "Improve this image while preserving its main subject.",
        size: "1024x1024"
      });
      return res.json({ reply: "Ini hasil edit gambar dari KAZHH AI.", image: result.data?.[0]?.b64_json });
    }

    const content = [];
    if (message) content.push({ type: "input_text", text: message });
    if (req.file) {
      const mime = req.file.mimetype;
      const dataUrl = `data:${mime};base64,${req.file.buffer.toString("base64")}`;
      content.push({ type: "input_image", image_url: dataUrl, detail: "auto" });
    }
    const response = await client.responses.create({
      model: process.env.OPENAI_CHAT_MODEL || "gpt-4.1-mini",
      instructions: "Kamu adalah KAZHH AI, asisten yang ramah, jelas, aman, dan membantu dalam bahasa pengguna.",
      input: [{ role: "user", content }]
    });
    res.json({ reply: response.output_text || "Maaf, belum ada jawaban yang bisa ditampilkan." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err?.message || "Terjadi kesalahan pada server." });
  }
});

app.use((err, _req, res, _next) => res.status(400).json({ error: err.message || "Upload gagal." }));
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`KAZHH AI berjalan di http://localhost:${port}`));
