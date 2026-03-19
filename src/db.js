const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

// Save data to a file named 'eyetinerary_db.json' in the root folder
const adapter = new FileSync(path.join(__dirname, '../eyetinerary_db.json'));
const db = low(adapter);

// Set defaults (Empty arrays if file doesn't exist)
db.defaults({ 
  trips: [],       // The "Conceptual Sessions"
  uploads: []      // All raw files
}).write();

module.exports = db;