const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// ફોટો સેવ કરવા માટે ફોલ્ડર
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `photo_${Date.now()}.jpg`)
});
const upload = multer({ storage: storage });

// 1. લોકેશન અપલોડ કરવા માટે
app.post('/location', (req, res) => {
  const { lat, lng } = req.body;
  fs.writeFileSync(path.join(__dirname, 'location.json'), JSON.stringify({ lat, lng, time: new Date() }));
  res.json({ message: 'Location saved' });
});

// 2. લોકેશન વાંચવા માટે
app.get('/location', (req, res) => {
  const filePath = path.join(__dirname, 'location.json');
  if (fs.existsSync(filePath)) {
    res.json(JSON.parse(fs.readFileSync(filePath)));
  } else {
    res.status(404).json({ error: 'No location yet' });
  }
});

// 3. ફોટો અપલોડ કરવા માટે
app.post('/upload', upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).send('No file uploaded.');
  res.json({ message: 'Photo uploaded', filename: req.file.filename });
});

// 4. ફોટો જોવા માટે
app.use('/uploads', express.static(uploadDir));

// 5. કમાન્ડ સેવ કરવા માટે
app.post('/command', (req, res) => {
  const { action } = req.body;
  fs.writeFileSync(path.join(__dirname, 'command.json'), JSON.stringify({ action }));
  res.json({ message: 'Command saved' });
});

// 6. કમાન્ડ વાંચવા માટે
app.get('/command', (req, res) => {
  const filePath = path.join(__dirname, 'command.json');
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath));
    fs.unlinkSync(filePath); // વાંચ્યા પછી ડિલીટ કરો
    res.json(data);
  } else {
    res.json({ action: 'none' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});