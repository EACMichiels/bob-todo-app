# Todo App Backend

Flask REST API backend for the Todo application with SQLite database.

## Features

- RESTful API with CRUD operations
- SQLite database (no separate installation needed)
- CORS enabled for frontend communication
- Input validation and error handling
- Automatic database initialization

## Requirements

- Python 3.8 or higher
- pip (Python package manager)

## Installation

1. **Navigate to the backend directory:**
   ```bash
   cd todo-app/backend
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

1. **Start the Flask server:**
   ```bash
   python app.py
   ```

2. **The API will be available at:**
   ```
   http://localhost:5000
   ```

## API Endpoints

### Get All Todos
```
GET /api/todos
```
Returns an array of all todos, ordered by creation date (newest first).

### Get Single Todo
```
GET /api/todos/<id>
```
Returns a specific todo by ID.

### Create Todo
```
POST /api/todos
Content-Type: application/json

{
  "title": "Todo title",
  "description": "Optional description",
  "completed": false
}
```
Creates a new todo. Only `title` is required.

### Update Todo
```
PUT /api/todos/<id>
Content-Type: application/json

{
  "title": "Updated title",
  "description": "Updated description",
  "completed": true
}
```
Updates an existing todo. All fields are optional.

### Delete Todo
```
DELETE /api/todos/<id>
```
Deletes a todo by ID.

## Database Schema

**Table: todos**

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| title | STRING(200) | Todo title (required) |
| description | TEXT | Todo description (optional) |
| completed | BOOLEAN | Completion status (default: false) |
| created_at | DATETIME | Creation timestamp (auto-generated) |

## Response Format

### Success Response
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "created_at": "2026-02-24T10:00:00"
}
```

### Error Response
```json
{
  "error": "Error message description"
}
```

## Error Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (invalid input)
- `404` - Not Found (todo doesn't exist)
- `500` - Internal Server Error

## Database File

The SQLite database file (`todos.db`) will be automatically created in the backend directory when you first run the application.

## Development

- Debug mode is enabled by default
- The server will automatically reload when you make changes to the code
- Database is created automatically on first run

## Testing with curl

**Create a todo:**
```bash
curl -X POST http://localhost:5000/api/todos -H "Content-Type: application/json" -d "{\"title\":\"Test Todo\",\"description\":\"This is a test\"}"
```

**Get all todos:**
```bash
curl http://localhost:5000/api/todos
```

**Update a todo:**
```bash
curl -X PUT http://localhost:5000/api/todos/1 -H "Content-Type: application/json" -d "{\"completed\":true}"
```

**Delete a todo:**
```bash
curl -X DELETE http://localhost:5000/api/todos/1
```

## Troubleshooting

**Port already in use:**
- Change the port in `app.py`: `app.run(debug=True, host='localhost', port=5001)`

**Database locked error:**
- Close any other applications that might be accessing the database
- Delete `todos.db` and restart the application

**Import errors:**
- Make sure the virtual environment is activated
- Reinstall dependencies: `pip install -r requirements.txt`