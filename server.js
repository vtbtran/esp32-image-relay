const express = require('express');
const axios = require('axios');
const FormData = require('form-data');

const app = express();

// Chap nhan body la raw text (Base64 tu ESP32) toi da 10MB
app.use(express.text({ limit: '10mb' }));
app.use(express.json({ limit: '10mb' }));

// API Key ImgBB - Lay mien phi tai https://api.imgbb.com/
// Dien vao bien moi truong IMGBB_API_KEY tren Railway
const IMGBB_KEY = process.env.IMGBB_API_KEY || 'DIEN_API_KEY_IMGBB_VAO_DAY';

// ============================================================
// POST /upload
// Body: raw base64 string (text/plain)
// Response: { "url": "https://i.ibb.co/...", "status": "ok" }
// ============================================================
app.post('/upload', async (req, res) => {
  try {
    const base64Data = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    if (!base64Data || base64Data.length < 100) {
      return res.status(400).json({ error: 'Khong co du lieu anh!' });
    }

    console.log(`[+] Nhan anh tu ESP32: ${base64Data.length} ky tu`);

    // Gui len ImgBB
    const form = new FormData();
    form.append('key', IMGBB_KEY);
    form.append('image', base64Data);

    const response = await axios.post('https://api.imgbb.com/1/upload', form, {
      headers: form.getHeaders(),
      timeout: 30000
    });

    const imageUrl = response.data.data.url;
    console.log(`[+] Link anh: ${imageUrl}`);

    res.json({ url: imageUrl, status: 'ok' });

  } catch (err) {
    console.error('[!] Loi upload:', err.response?.data || err.message);
    res.status(500).json({
      error: err.message,
      detail: err.response?.data || null
    });
  }
});

// Health check
app.get('/', (req, res) => {
  res.send(`
    <h2>ESP32 Image Relay Server</h2>
    <p>Status: ✅ Online</p>
    <p>Endpoint: POST /upload (Content-Type: text/plain, Body: base64)</p>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[*] Server dang chay tren port ${PORT}`);
});
