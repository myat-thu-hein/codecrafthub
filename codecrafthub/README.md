# CodeCraftHub

A simple personalized learning platform API where developers can track the courses they want to learn. Built with Node.js and Express, using a JSON file for storage (no database).

## Features
- Create, read, update and delete courses (full CRUD)
- Data stored in `courses.json` (created automatically)
- Validation for required fields, date format (YYYY-MM-DD) and status values
- Clear error messages (400, 404, 500)

Each course has: `id`, `name`, `description`, `target_date`, `status` (`Not Started`, `In Progress`, `Completed`) and `created_at`.

## Installation
```bash
git clone <your-repo-url>
cd codecrafthub
npm install
```

## Running the application
```bash
npm start
```
The API runs at `http://localhost:5000`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/courses` | Add a new course |
| GET | `/api/courses` | Get all courses |
| GET | `/api/courses/:id` | Get one course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |

### Examples
Add a course:
```bash
curl -X POST http://localhost:5000/api/courses -H "Content-Type: application/json" -d '{"name":"Python Basics","description":"Learn Python fundamentals","target_date":"2025-12-31","status":"Not Started"}'
```
Get all courses:
```bash
curl http://localhost:5000/api/courses
```
Get one course:
```bash
curl http://localhost:5000/api/courses/1
```
Update a course:
```bash
curl -X PUT http://localhost:5000/api/courses/1 -H "Content-Type: application/json" -d '{"status":"In Progress"}'
```
Delete a course:
```bash
curl -X DELETE http://localhost:5000/api/courses/1
```

## Troubleshooting
- **Port 5000 already in use:** stop the other process (`fuser -k 5000/tcp`) and run `npm start` again.
- **`Cannot find module 'express'`:** run `npm install`.
- **400 Validation failed:** check that all fields are present, the date is `YYYY-MM-DD`, and the status is one of the allowed values.
- **404 Course not found:** check the id with `GET /api/courses`.
