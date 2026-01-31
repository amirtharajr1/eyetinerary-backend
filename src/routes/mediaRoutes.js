const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const Busboy = require('busboy');

// GET request to serve a simple HTML upload page for testing
router.get('/test-upload', (req, res) => {
  res.send(`
    <html>
      <body style="font-family: sans-serif; padding: 20px; text-align: center;">
        <h2>Eyetinerary Upload Test</h2>
        <form action="/api/media/stream-upload" method="POST" enctype="multipart/form-data">
          <input type="file" name="file" style="margin-bottom: 20px;" /><br/>
          <button type="submit" style="padding: 10px 20px; font-size: 16px;">Upload Image/Video</button>
        </form>
      </body>
    </html>
  `);
});

// POST request to handle the stream
router.post('/stream-upload', (req, res) => {
  const busboy = Busboy({ headers: req.headers });

  busboy.on('file', (fieldname, file, info) => {
    const { filename } = info;
    console.log(`Receiving file: ${filename}`);

    // Save to the 'uploads' folder in your project root
    const saveTo = path.join(__dirname, '../../uploads', filename);
    const writeStream = fs.createWriteStream(saveTo);

    file.pipe(writeStream);
  });

  busboy.on('finish', () => {
    res.send('Upload complete! Check the computer uploads folder.');
  });

  req.pipe(busboy);
});

module.exports = router;