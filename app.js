// ===== TASKFLOW APP =====
'use strict';

// ---- State ----
let tasks = [];
let editingId = null;
let deleteTargetId = null;
let activeFilter = 'all';
let activePriorityFilter = null;

// ---- DOM Refs ----
const taskList       = document.getElementById('taskList');
const emptyState     = document.getElementById('emptyState');
const emptyDesc      = document.getElementById('emptyDesc');
const addTaskForm    = document.getElementById('addTaskForm');
const taskTitle      = document.getElementById('taskTitle');
const taskCategory   = document.getElementById('taskCategory');
const taskPriority   = document.getElementById('taskPriority');
const taskDueDate    = document.getElementById('taskDueDate');
const taskNotes      = document.getElementById('taskNotes');
const charCount      = document.getElementById('charCount');
const addBtnText     = document.getElementById('addBtnText');
const cancelEditBtn  = document.getElementById('cancelEditBtn');
const searchInput    = document.getElementById('searchInput');
const sortSelect     = document.getElementById('sortSelect');
const totalCount     = document.getElementById('totalCount');
const doneCount      = document.getElementById('doneCount');
const pendingCount   = document.getElementById('pendingCount');
const progressFill   = document.getElementById('progressFill');
const progressPct    = document.getElementById('progressPercent');
const pageSubtitle   = document.getElementById('pageSubtitle');
const filterAllCount = document.getElementById('filterAllCount');
const filterActiveCount   = document.getElementById('filterActiveCount');
const filterCompletedCount = document.getElementById('filterCompletedCount');
const toast          = document.getElementById('toast');
const modalOverlay   = document.getElementById('modalOverlay');
const modalConfirm   = document.getElementById('modalConfirm');
const modalCancel    = document.getElementById('modalCancel');
const clearCompleted = document.getElementById('clearCompleted');
const mobileMenuBtn  = document.getElementById('mobileMenuBtn');
const sidebar        = document.getElementById('sidebar');

// ---- Helpers ----
function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

function saveTasks() { localStorage.setItem('taskflow_tasks', JSON.stringify(tasks)); }

function loadTasks() {
  try { tasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || []; }
  catch { tasks = []; }
}

let toastTimer;
function showToast(msg, type = 'success') {
  toast.textContent = msg;
  toast.className = `toast toast--${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr + 'T00:00:00') < new Date(new Date().toDateString());
}

const categoryEmoji = {
  general: '📋', work: '💼', personal: '🏠',
  health: '💪', learning: '📚', shopping: '🛒'
};

// ---- Filter & Sort ----
function getFiltered() {
  let list = [...tasks];

  // Search
  const q = searchInput.value.trim().toLowerCase();
  if (q) list = list.filter(t => t.title.toLowerCase().includes(q) || (t.notes || '').toLowerCase().includes(q));

  // Status filter
  if (activeFilter === 'active')    list = list.filter(t => !t.done);
  if (activeFilter === 'completed') list = list.filter(t => t.done);

  // Priority filter
  if (activePriorityFilter) list = list.filter(t => t.priority === activePriorityFilter);

  // Sort
  const sort = sortSelect.value;
  if (sort === 'newest')   list.sort((a,b) => b.createdAt - a.createdAt);
  if (sort === 'oldest')   list.sort((a,b) => a.createdAt - b.createdAt);
  if (sort === 'alpha')    list.sort((a,b) => a.title.localeCompare(b.title));
  if (sort === 'priority') {
    const rank = { high:0, medium:1, low:2 };
    list.sort((a,b) => rank[a.priority] - rank[b.priority]);
  }
  return list;
}

// ---- Render ----
function render() {
  const filtered = getFiltered();
  taskList.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
    const q = searchInput.value.trim();
    emptyDesc.textContent = q
      ? `No tasks match "${q}".`
      : activeFilter === 'completed' ? 'No completed tasks yet. Keep going!'
      : activeFilter === 'active'    ? 'No pending tasks. You\'re all caught up! 🎉'
      : 'Start by adding a task above. Let\'s get productive!';
  } else {
    emptyState.style.display = 'none';
    filtered.forEach(t => taskList.appendChild(createCard(t)));
  }

  updateStats();
}

function createCard(task) {
  const card = document.createElement('div');
  card.className = `task-card task-card--${task.priority} ${task.done ? 'task-card--done' : ''}`;
  card.dataset.id = task.id;

  const overdue = isOverdue(task.dueDate) && !task.done;
  const duePart = task.dueDate
    ? `<span class="task-due ${overdue ? 'task-due--overdue' : ''}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        ${overdue ? '⚠ ' : ''}${formatDate(task.dueDate)}
       </span>`
    : '';

  card.innerHTML = `
    <button class="task-checkbox ${task.done ? 'checked' : ''}" data-id="${task.id}" aria-label="Toggle task done" id="check-${task.id}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
    </button>
    <div class="task-body">
      <div class="task-meta">
        <span class="task-category">${categoryEmoji[task.category] || '📋'} ${task.category}</span>
        <span class="task-priority-badge task-priority-badge--${task.priority}">${task.priority}</span>
        ${duePart}
      </div>
      <div class="task-title">${escapeHtml(task.title)}</div>
      ${task.notes ? `<div class="task-notes">${escapeHtml(task.notes)}</div>` : ''}
    </div>
    <div class="task-actions">
      <button class="task-action-btn task-action-btn--edit" data-id="${task.id}" aria-label="Edit task" id="edit-${task.id}" title="Edit">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      <button class="task-action-btn task-action-btn--delete" data-id="${task.id}" aria-label="Delete task" id="delete-${task.id}" title="Delete">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
      </button>
    </div>`;
  return card;
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function updateStats() {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  const active = total - done;
  const pct = total ? Math.round((done / total) * 100) : 0;

  totalCount.textContent   = total;
  doneCount.textContent    = done;
  pendingCount.textContent = active;
  progressFill.style.width = pct + '%';
  progressPct.textContent  = pct + '%';
  pageSubtitle.textContent = total === 0
    ? 'Add your first task to get started!'
    : `${active} task${active !== 1 ? 's' : ''} remaining — ${pct}% complete`;

  filterAllCount.textContent       = total;
  filterActiveCount.textContent    = active;
  filterCompletedCount.textContent = done;
}

// ---- Add / Edit Task ----
addTaskForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) { taskTitle.focus(); showToast('Please enter a task title.', 'error'); return; }

  if (editingId) {
    const idx = tasks.findIndex(t => t.id === editingId);
    if (idx !== -1) {
      tasks[idx] = { ...tasks[idx], title, category: taskCategory.value, priority: taskPriority.value, dueDate: taskDueDate.value, notes: taskNotes.value.trim() };
    }
    editingId = null;
    addBtnText.textContent = 'Add Task';
    cancelEditBtn.style.display = 'none';
    showToast('Task updated!', 'info');
  } else {
    tasks.unshift({ id: genId(), title, category: taskCategory.value, priority: taskPriority.value, dueDate: taskDueDate.value, notes: taskNotes.value.trim(), done: false, createdAt: Date.now() });
    showToast('Task added!', 'success');
  }
  saveTasks(); resetForm(); render();
});

function resetForm() {
  addTaskForm.reset();
  charCount.textContent = '0/100';
  editingId = null;
  addBtnText.textContent = 'Add Task';
  cancelEditBtn.style.display = 'none';
  taskTitle.focus();
}

cancelEditBtn.addEventListener('click', resetForm);

// Char counter
taskTitle.addEventListener('input', () => {
  charCount.textContent = `${taskTitle.value.length}/100`;
});

// ---- Toggle Done ----
function toggleDone(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  t.done = !t.done;
  saveTasks(); render();
  showToast(t.done ? '✅ Task completed!' : 'Task marked active.', t.done ? 'success' : 'info');
}

// ---- Edit Task ----
function startEdit(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editingId = id;
  taskTitle.value    = t.title;
  taskCategory.value = t.category;
  taskPriority.value = t.priority;
  taskDueDate.value  = t.dueDate || '';
  taskNotes.value    = t.notes  || '';
  charCount.textContent = `${t.title.length}/100`;
  addBtnText.textContent = 'Update Task';
  cancelEditBtn.style.display = 'inline-flex';
  document.querySelector('.add-task-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  taskTitle.focus();
}

// ---- Delete Task ----
function confirmDelete(id) {
  deleteTargetId = id;
  modalOverlay.classList.add('show');
}
modalConfirm.addEventListener('click', () => {
  if (!deleteTargetId) return;
  const card = taskList.querySelector(`[data-id="${deleteTargetId}"]`);
  if (card) { card.classList.add('removing'); setTimeout(doDelete, 280); }
  else doDelete();
  modalOverlay.classList.remove('show');
});
function doDelete() {
  tasks = tasks.filter(t => t.id !== deleteTargetId);
  deleteTargetId = null;
  saveTasks(); render();
  showToast('Task deleted.', 'error');
}
modalCancel.addEventListener('click', () => { modalOverlay.classList.remove('show'); deleteTargetId = null; });
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) { modalOverlay.classList.remove('show'); deleteTargetId = null; } });

// ---- Clear Completed ----
clearCompleted.addEventListener('click', () => {
  const count = tasks.filter(t => t.done).length;
  if (!count) { showToast('No completed tasks to clear.', 'info'); return; }
  tasks = tasks.filter(t => !t.done);
  saveTasks(); render();
  showToast(`Cleared ${count} completed task${count !== 1 ? 's' : ''}.`, 'success');
});

// ---- Delegated Events ----
taskList.addEventListener('click', e => {
  const checkBtn  = e.target.closest('.task-checkbox');
  const editBtn   = e.target.closest('.task-action-btn--edit');
  const deleteBtn = e.target.closest('.task-action-btn--delete');
  if (checkBtn)  toggleDone(checkBtn.dataset.id);
  if (editBtn)   startEdit(editBtn.dataset.id);
  if (deleteBtn) confirmDelete(deleteBtn.dataset.id);
});

// ---- Filter Buttons ----
document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn[data-filter]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    activePriorityFilter = null;
    document.querySelectorAll('.filter-btn[data-priority]').forEach(b => b.classList.remove('active'));
    render();
  });
});
document.querySelectorAll('.filter-btn[data-priority]').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.priority;
    if (activePriorityFilter === p) {
      activePriorityFilter = null;
      btn.classList.remove('active');
    } else {
      document.querySelectorAll('.filter-btn[data-priority]').forEach(b => b.classList.remove('active'));
      activePriorityFilter = p;
      btn.classList.add('active');
    }
    render();
  });
});

// ---- Search & Sort ----
searchInput.addEventListener('input', render);
sortSelect.addEventListener('change', render);

// ---- Mobile Sidebar ----
const overlay = document.createElement('div');
overlay.className = 'sidebar-overlay';
document.body.appendChild(overlay);

// inject overlay CSS inline (already in overlay.css, but need it loaded)
const link = document.createElement('link');
link.rel = 'stylesheet'; link.href = 'overlay.css';
document.head.appendChild(link);

function openSidebar()  { sidebar.classList.add('open'); overlay.classList.add('show'); }
function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('show'); }
mobileMenuBtn.addEventListener('click', openSidebar);
overlay.addEventListener('click', closeSidebar);
document.getElementById('sidebarToggle').addEventListener('click', closeSidebar);

// Close sidebar on filter/priority click (mobile)
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => { if (window.innerWidth <= 768) closeSidebar(); });
});

// ---- Init ----
loadTasks();
render();
