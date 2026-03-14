const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const dbPath = path.join(__dirname, 'database', 'demographics.db');
const db = new sqlite3.Database(dbPath);

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Create the demographics table if it doesn't exist
db.run(`
CREATE TABLE IF NOT EXISTS demographics (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	firstName TEXT,
	lastName TEXT,
	age INTEGER,
	email TEXT,
	gender TEXT,
	city TEXT
)
`);

// Create (POST) Endpoint
app.post('/api/demographics', (req, res) => {
	const { firstName, lastName, age, email, gender, city } = req.body;
	const query = `INSERT INTO demographics (firstName, lastName, age, email, gender, city) VALUES (?, ?, ?, ?, ?, ?)`;
	db.run(query, [firstName, lastName, age, email, gender, city], function (err) {
		if (err) return res.status(500).json({ error: err.message });
		res.json({ id: this.lastID });
	});
});

// Read (GET) Endpoint
app.get('/api/demographics', (req, res) => {
	db.all('SELECT * FROM demographics', (err, rows) => {
		if (err) return res.status(500).json({ error: err.message });
		res.json(rows);
	});
});

// Update (PUT) Endpoint
app.put('/api/demographics/:id', (req, res) => {
	const { id } = req.params;
	const { firstName, lastName, age, email, gender, city } = req.body;
	const query = `
		UPDATE demographics SET firstName = ?, lastName = ?, age = ?, email = ?, gender = ?, city = ?
		WHERE id = ?
	`;
	db.run(query, [firstName, lastName, age, email, gender, city, id], function (err) {
		if (err) return res.status(500).json({ error: err.message });
		res.json({ message: 'Record updated successfully' });
	});
});

// Delete (DELETE) Endpoint
app.delete('/api/demographics/:id', (req, res) => {
	const { id } = req.params;
	db.run('DELETE FROM demographics WHERE id = ?', id, function (err) {
		if (err) return res.status(500).json({ error: err.message });
		res.json({ message: 'Record deleted successfully' });
	});
});

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
