// One JavaScript file for the whole project
// Basic to-do with: add, display, filter, delete + simple validation + localStorage
(function(){
  "use strict";

  /** @type {Array<{id:string,text:string,due:string,done:boolean}>} */
  let todos = load();

  // Elements
  const form = document.getElementById('todo-form');
  const textInput = document.getElementById('todo-text');
  const dateInput = document.getElementById('todo-date');
  const textError = document.getElementById('text-error');
  const dateError = document.getElementById('date-error');

  const statusFilter = document.getElementById('status-filter');
  const searchInput = document.getElementById('search-input');
  const dateScope = document.getElementById('date-scope');

  const list = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');

  // init
  render();

  // Form submit (Add)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const text = textInput.value.trim();
    const date = dateInput.value;

    let valid = true;
    if (text.length < 3){
      textError.textContent = 'Task must be at least 3 characters.';
      valid = false;
    }
    if (!date){
      dateError.textContent = 'Due date is required.';
      valid = false;
    }

    if (!valid) return;

    const todo = {
      id: String(Date.now()),
      text,
      due: date,
      done: false
    };
    todos.push(todo);
    save();
    form.reset();
    render();
  });

  // Filters
  statusFilter.addEventListener('change', render);
  searchInput.addEventListener('input', render);
  dateScope.addEventListener('change', render);

  // Helpers
  function render(){
    const now = new Date();
    const todayStr = toDateInputValue(now);

    const filtered = todos.filter(t => {
      // status
      if (statusFilter.value === 'pending' && t.done) return false;
      if (statusFilter.value === 'done' && !t.done) return false;

      // search text
      const q = searchInput.value.trim().toLowerCase();
      if (q && !t.text.toLowerCase().includes(q)) return false;

      // date scope
      if (dateScope.value !== 'any'){
        if (dateScope.value === 'today' && t.due !== todayStr) return false;
        if (dateScope.value === 'overdue' && !(t.due < todayStr && !t.done)) return false;
        if (dateScope.value === 'upcoming' && !(t.due > todayStr)) return false;
      }
      return true;
    });

    list.innerHTML = '';
    if (filtered.length === 0){
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
    }

    filtered
      .sort((a,b) => a.due.localeCompare(b.due))
      .forEach(t => {
        const li = document.createElement('li');
        li.className = 'item' + (t.done ? ' done' : '');
        li.setAttribute('data-id', t.id);

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = t.done;
        checkbox.addEventListener('change', () => toggleDone(t.id));

        const textWrap = document.createElement('div');
        textWrap.className = 'text';
        const title = document.createElement('b');
        title.textContent = t.text;
        const badge = document.createElement('span');
        const todayStr = toDateInputValue(new Date());
        const overdue = t.due < todayStr && !t.done;
        badge.className = 'badge ' + (t.done ? 'ok' : overdue ? 'overdue' : '');
        badge.textContent = (t.done ? 'Done' : overdue ? 'Overdue' : 'Due ' + prettyDate(t.due));

        textWrap.appendChild(title);
        textWrap.appendChild(badge);

        const actions = document.createElement('div');
        actions.className = 'actions';
        const delBtn = document.createElement('button');
        delBtn.className = 'icon-btn danger';
        delBtn.title = 'Delete';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => remove(t.id));

        const editBtn = document.createElement('button');
        editBtn.className = 'icon-btn primary';
        editBtn.title = 'Toggle done';
        editBtn.textContent = t.done ? 'Mark Pending' : 'Mark Done';
        editBtn.addEventListener('click', () => toggleDone(t.id));

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        li.appendChild(checkbox);
        li.appendChild(textWrap);
        li.appendChild(actions);
        list.appendChild(li);
      });
  }

  function toggleDone(id){
    const idx = todos.findIndex(t => t.id === id);
    if (idx !== -1){
      todos[idx].done = !todos[idx].done;
      save();
      render();
    }
  }

  function remove(id){
    todos = todos.filter(t => t.id !== id);
    save();
    render();
  }

  function clearErrors(){
    textError.textContent = '';
    dateError.textContent = '';
  }

  function save(){
    localStorage.setItem('codingcamp_todos', JSON.stringify(todos));
  }
  function load(){
    try{
      const raw = localStorage.getItem('codingcamp_todos');
      if(!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    }catch{
      return [];
    }
  }

  function toDateInputValue(date){
    const y = date.getFullYear();
    const m = String(date.getMonth()+1).padStart(2,'0');
    const d = String(date.getDate()).padStart(2,'0');
    return `${y}-${m}-${d}`;
  }

  function prettyDate(iso){
    try{
      const [y,m,d] = iso.split('-').map(Number);
      const dt = new Date(y, m-1, d);
      return dt.toLocaleDateString(undefined, {year:'numeric', month:'short', day:'numeric'});
    }catch{
      return iso;
    }
  }
})();
