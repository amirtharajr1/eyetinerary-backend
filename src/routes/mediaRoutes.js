const express = require('express');
const router = express.Router();
const Busboy = require('busboy');
const fs = require('fs');
const path = require('path');
const exifParser = require('exif-parser');
const db = require('../db'); 

// ... (Keep the GET routes /test and /db exactly the same as before) ...
router.get('/test', (req, res) => {
    // ... (Your existing HTML code) ...
    res.send(`
    <html>
      <body style="font-family: -apple-system, sans-serif; padding: 40px; text-align: center; background-color: #f4f4f9;">
        <h1 style="color: #2c3e50;">👁️ Eyetinerary</h1>
        <p>Upload media to your visual travel log</p>
        
        <form action="/api/media/upload" method="POST" enctype="multipart/form-data" style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); max-width: 400px; margin: 0 auto;">
          <div style="margin-bottom: 20px; text-align: left;">
            <label style="font-weight: bold; display: block; margin-bottom: 5px;">Trip Name (Session)</label>
            <input type="text" name="tripName" placeholder="e.g., Paris 2026" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px;" />
          </div>

          <input type="file" name="mediaFile" style="margin: 20px 0;" /><br/>
          
          <button type="submit" style="width: 100%; padding: 12px; font-size: 1rem; background: #007AFF; color: white; border: none; border-radius: 6px; cursor: pointer;">
            Add to Itinerary
          </button>
        </form>

        <br/>
        <a href="/api/media/db" target="_blank" style="text-decoration: none; color: #007AFF; font-weight: bold;">📂 View Eyetinerary Database</a>
      </body>
    </html>
  `);
});

router.get('/db', (req, res) => {
  const data = db.getState();
  res.json(data);
});

// POST: Upload Logic (Updated with Timestamp)
router.post('/upload', (req, res) => {
  const busboy = Busboy({ headers: req.headers });
  let uploadPath, fileName, tripName = 'Uncategorized';

  busboy.on('field', (fieldname, val) => {
    if (fieldname === 'tripName' && val.trim() !== "") tripName = val;
  });

  busboy.on('file', (fieldname, file, info) => {
    fileName = `${Date.now()}-${info.filename}`;
    uploadPath = path.join(__dirname, '../../uploads', fileName);
    file.pipe(fs.createWriteStream(uploadPath));
  });

  busboy.on('finish', () => {
    try {
      const buffer = fs.readFileSync(uploadPath);
      const parser = exifParser.create(buffer);
      const result = parser.parse();

      // --- LOGIC FOR TIMESTAMP ---
      // 1. Try to get the "Original Date" from the camera metadata
      // 2. If missing, use the current time (Date.now)
      const photoDate = result.tags.DateTimeOriginal 
        ? new Date(result.tags.DateTimeOriginal * 1000) // EXIF uses seconds, JS uses milliseconds
        : new Date();

      // Find or Create Trip
      let trip = db.get('trips').find({ name: tripName }).value();
      if (!trip) {
        trip = { id: Date.now().toString(), name: tripName, createdAt: new Date(), photoCount: 0 };
        db.get('trips').push(trip).write();
      }

      // Create Image Record with Timestamp
      const imageRecord = {
        id: Date.now(),
        tripId: trip.id,
        url: `/uploads/${fileName}`,
        timestamp: photoDate,  // <--- HERE IS THE NEW FIELD
        camera: result.tags.Model || 'Unknown',
        gps: result.tags.GPSLatitude ? { lat: result.tags.GPSLatitude, lng: result.tags.GPSLongitude } : null
      };

      db.get('uploads').push(imageRecord).write();
      db.get('trips').find({ id: trip.id }).assign({ photoCount: trip.photoCount + 1 }).write();

      console.log(`✅ Saved ${tripName} with time: ${photoDate}`);
      res.redirect('/api/media/db');

    } catch (err) {
      console.error(err);
      res.status(500).send("Error processing upload");
    }
  });

  req.pipe(busboy);
});

module.exports = router;