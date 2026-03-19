const express = require('express');
const cors = require('cors');
const path = require('path');
const ip = require('ip'); // To help us find your computer's IP
const mediaRoutes = require('./routes/mediaRoutes');

const app = express();
const PORT = 3000;

// Allow your phone to talk to this computer
app.use(cors()); 

// Route for uploads
app.use('/api/media', mediaRoutes);

// Serve the 'uploads' folder so you can view images in the browser after uploading
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Redirect root to test upload page
app.get('/test-upload', (req, res) => {
  res.redirect('/api/media/test');
});

// Start the server
app.listen(PORT, '0.0.0.0', () => { // '0.0.0.0' allows external access
  console.log(`Server running!`);
  console.log(`To test from your phone, connect to same Wi-Fi and go to:`);
  console.log(`👉 http://${ip.address()}:${PORT}/test-upload`);
});