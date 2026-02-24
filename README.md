# 📝 Bob Todo App

A modern, responsive todo list application built with vanilla JavaScript, HTML, and CSS. This app features a clean user interface with real-time statistics, filtering capabilities, and a beautiful gradient design.

## ✨ Features

- **Add Todos**: Quickly add new tasks with a simple input field
- **Toggle Completion**: Mark tasks as complete or incomplete with a single click
- **Delete Todos**: Remove tasks you no longer need (with confirmation)
- **Filter Views**: View all todos, only active ones, or only completed ones
- **Real-time Statistics**: See total, active, and completed task counts at a glance
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI**: Beautiful gradient background with smooth animations
- **Error Handling**: Graceful error messages and retry functionality
- **Loading States**: Visual feedback during data operations

## 🚀 Getting Started

### Prerequisites

This is a frontend-only application that expects a backend API server. You'll need:

- A web browser (Chrome, Firefox, Safari, or Edge)
- A backend API server running on `http://localhost:3000/api`

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/bob-todo-app.git
cd bob-todo-app
```

2. Open `index.html` in your web browser:
```bash
# On macOS
open index.html

# On Windows
start index.html

# On Linux
xdg-open index.html
```

Alternatively, you can use a local development server:
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js http-server
npx http-server
```

## 🔧 Configuration

The app is configured to connect to a backend API at `http://localhost:3000/api`. To change this:

1. Open `app.js`
2. Modify the `API_BASE_URL` constant at the top of the file:
```javascript
const API_BASE_URL = 'http://your-api-url.com/api';
```

## 📡 API Requirements

The app expects a REST API with the following endpoints:

- `GET /api/todos` - Fetch all todos
- `POST /api/todos` - Create a new todo (body: `{title: string}`)
- `PUT /api/todos/:id` - Update a todo (body: `{completed: boolean}`)
- `DELETE /api/todos/:id` - Delete a todo

### Expected Todo Object Structure

```json
{
  "id": 1,
  "title": "Example todo",
  "completed": false,
  "createdAt": "2026-02-24T12:00:00.000Z"
}
```

## 🎨 Customization

### Colors

The app uses CSS custom properties (variables) for easy theming. Edit the `:root` section in `styles.css`:

```css
:root {
    --primary-color: #6366f1;
    --primary-hover: #4f46e5;
    --success-color: #10b981;
    --danger-color: #ef4444;
    /* ... more variables */
}
```

### Background Gradient

Change the body background gradient in `styles.css`:

```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

## 📁 Project Structure

```
bob-todo-app/
├── index.html      # Main HTML structure
├── styles.css      # All styling and responsive design
├── app.js          # Application logic and API integration
├── .gitignore      # Git ignore rules
└── README.md       # This file
```

## 🛠️ Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with Flexbox, Grid, and animations
- **JavaScript (ES6+)**: Async/await, Fetch API, DOM manipulation
- **No frameworks**: Pure vanilla JavaScript for maximum performance

## 🌟 Key Features Explained

### State Management
The app maintains a local state of todos in memory, syncing with the backend API for persistence.

### Error Handling
Comprehensive try/catch blocks ensure graceful error handling with user-friendly messages.

### Responsive Design
Mobile-first approach with breakpoints at 640px and 480px for optimal viewing on all devices.

### Accessibility
- Semantic HTML elements
- Proper ARIA labels
- Keyboard navigation support
- High contrast colors

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

Created with ❤️ by IBM Bob

## 🙏 Acknowledgments

- Design inspiration from modern todo applications
- Built as a demonstration of clean, well-documented JavaScript code
- Perfect for learning frontend development concepts

---

**Note**: This is a frontend application that requires a backend API server to function. Make sure your API server is running before using the app.