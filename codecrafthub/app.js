// CodeCraftHub - Personal learning goal tracker API
// A simple Express REST API that stores courses in a JSON file.

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Path to the JSON file used as our "database"
const DATA_FILE = path.join(__dirname, 'courses.json');

// Allowed values for the status field
const VALID_STATUSES = ['Not Started', 'In Progress', 'Completed'];

// Middleware: parse JSON request bodies into req.body
const cors = require('cors');
app.use(cors());
app.use(express.json());

// ---------- Helper functions ----------

// Create courses.json with an empty array if it does not exist yet
function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

// Read all courses from the JSON file
function readCourses() {
  ensureDataFile();
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data || '[]');
}

// Write all courses back to the JSON file
function writeCourses(courses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2));
}

// Check that a date string is in YYYY-MM-DD format and is a real date
function isValidDate(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime()) && date.toISOString().startsWith(dateString);
}

// Validate a course object. If partial is true (for updates),
// only the fields that are present are checked.
function validateCourse(course, partial = false) {
  const errors = [];
  const required = ['name', 'description', 'target_date', 'status'];

  if (!partial) {
    required.forEach((field) => {
      if (course[field] === undefined || course[field] === '') {
        errors.push(`Missing required field: ${field}`);
      }
    });
  }
  if (course.target_date !== undefined && !isValidDate(course.target_date)) {
    errors.push('target_date must be a valid date in YYYY-MM-DD format');
  }
  if (course.status !== undefined && !VALID_STATUSES.includes(course.status)) {
    errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
  }
  return errors;
}

// ---------- Routes ----------

// POST /api/courses - Add a new course
app.post('/api/courses', (req, res) => {
  try {
    const errors = validateCourse(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const courses = readCourses();
    // Auto-generate id: highest existing id + 1 (starts at 1)
    const newId = courses.length > 0 ? Math.max(...courses.map((c) => c.id)) + 1 : 1;

    const newCourse = {
      id: newId,
      name: req.body.name,
      description: req.body.description,
      target_date: req.body.target_date,
      status: req.body.status,
      created_at: new Date().toISOString()
    };

    courses.push(newCourse);
    writeCourses(courses);
    res.status(201).json(newCourse);
  } catch (err) {
    res.status(500).json({ error: 'Failed to save course', details: err.message });
  }
});

// GET /api/courses - Get all courses
app.get('/api/courses', (req, res) => {
  try {
    res.json(readCourses());
  } catch (err) {
    res.status(500).json({ error: 'Failed to read courses', details: err.message });
  }
});

// GET /api/courses/:id - Get a specific course
app.get('/api/courses/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const course = readCourses().find((c) => c.id === id);
    if (!course) {
      return res.status(404).json({ error: `Course with id ${id} not found` });
    }
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read courses', details: err.message });
  }
});

// PUT /api/courses/:id - Update a course (only the fields you send)
app.put('/api/courses/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const courses = readCourses();
    const index = courses.findIndex((c) => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: `Course with id ${id} not found` });
    }

    const errors = validateCourse(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    // Only allow these fields to be updated (id and created_at stay the same)
    const allowed = ['name', 'description', 'target_date', 'status'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        courses[index][field] = req.body[field];
      }
    });

    writeCourses(courses);
    res.json(courses[index]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update course', details: err.message });
  }
});

// DELETE /api/courses/:id - Delete a course
app.delete('/api/courses/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const courses = readCourses();
    const index = courses.findIndex((c) => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: `Course with id ${id} not found` });
    }

    const deleted = courses.splice(index, 1)[0];
    writeCourses(courses);
    res.json({ message: 'Course deleted successfully', course: deleted });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete course', details: err.message });
  }
});

// ---------- Start the server ----------
ensureDataFile();
app.listen(PORT, () => {
  console.log('- CodeCraftHub API is starting...');
  console.log(`- Data will be stored in: ${DATA_FILE}`);
  console.log(`- API is available at: http://localhost:${PORT}`);
});
