# Taskflow — Smart To-Do List

A clean, responsive, light-mode To-Do List web application built with pure HTML, CSS, and JavaScript. All tasks are persisted in the browser's **localStorage** — no backend required.

## ✨ Features

- **Add, Edit & Delete** tasks with a smooth, animated UI
- **Priority levels** — High 🔴, Medium 🟡, Low 🟢 with colour-coded cards
- **Categories** — General, Work, Personal, Health, Learning, Shopping
- **Due dates** with overdue detection and visual warning
- **Search** tasks by title or notes in real time
- **Sort** by Newest, Oldest, Priority, or A–Z
- **Filter** by All / Active / Completed, and by Priority
- **Progress bar** showing today's completion percentage
- **Stats panel** — Total, Done, Pending counts
- **Clear completed** tasks in one click
- **Toast notifications** for every action
- **Delete confirmation** modal to prevent accidents
- **Fully responsive** — mobile sidebar drawer included
- **LocalStorage persistence** — tasks survive page refreshes

## 🗂️ Project Structure

```
├── index.html      # App markup & layout
├── style.css       # Light-mode design system
├── overlay.css     # Mobile sidebar overlay
└── app.js          # Full CRUD logic & localStorage
```

## 🚀 Getting Started

No build tools needed. Simply open `index.html` in any modern browser:

```bash
# Clone the repo
git clone https://github.com/<your-username>/taskflow-todo.git

# Open in browser
start index.html   # Windows
open index.html    # macOS
```

## 🛠️ Tech Stack

| Layer      | Technology          |
|------------|---------------------|
| Structure  | HTML5               |
| Styling    | Vanilla CSS (light mode, no frameworks) |
| Logic      | Vanilla JavaScript (ES6+) |
| Storage    | Browser LocalStorage |
| Fonts      | Google Fonts — Inter, Outfit |

## 📸 Screenshot

> Light-mode UI with sidebar stats, filters, priority-coloured task cards, progress bar, and full CRUD controls.

---

**Built by Danish Tarar** · Rhombix Technologies Internship Task 2
