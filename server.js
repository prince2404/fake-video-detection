require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve HTML, CSS, JS files

// MySQL Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// API endpoint to save video ID
app.post('/api/save-video', (req, res) => {
    const { video_id, recorded_at } = req.body;
    
    const sql = 'INSERT INTO videos (video_id, recorded_at) VALUES (?, ?)';
    
    db.query(sql, [video_id, recorded_at], (err, result) => {
        if (err) {
            console.error('Error saving to database:', err);
            return res.json({ success: false, message: 'Failed to save' });
        }
        
        res.json({ success: true, message: 'Video ID saved successfully' });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});