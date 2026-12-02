const form = document.getElementById('expenseForm');
const nameInput = document.getElementById('expenseName');
const amountInput = document.getElementById('expenseAmount');
const categoryInput = document.getElementById('expenseCategory');
const dateInput = document.getElementById('expenseDate');
const expenseList = document.getElementById('expenseList');
const categoryFilter = document.getElementById('categoryFilter');
const formMessage = document.getElementById('formMessage');

const categoryIcons = {
  Food: '🍽️',
  Transport: '🚌',
  Shopping: '🛍️',
  Education: '📚',
  Bills: '💡',
  Other: '📌'
};

let expenses = [];
try {
  expenses = JSON.parse(localStorage.getItem('expenseEaseItems')) || [];
} catch (error) {
  expenses = [];
}

const today = new Date();
document.getElementById('todayDate').textContent = today.toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric'
});
dateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-');

function formatMoney(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(value);
}

function saveExpenses() {
  localStorage.setItem('expenseEaseItems', JSON.stringify(expenses));
}

function updateSummary() {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  document.getElementById('totalAmount').textContent = formatMoney(total);
  document.getElementById('transactionCount').textContent = expenses.length;
  document.getElementById('averageAmount').textContent =
    formatMoney(expenses.length ? total / expenses.length : 0);
}

function displayExpenses() {
  const selectedCategory = categoryFilter.value;
  const filtered = expenses
    .filter(expense => selectedCategory === 'All' || expense.category === selectedCategory)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  expenseList.innerHTML = '';

  if (filtered.length === 0) {
    const message = expenses.length === 0
      ? 'Add your first expense using the form.'
      : 'No expenses found in this category.';
    expenseList.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🧾</span>
        <strong>No expenses to show</strong>
        <p>${message}</p>
      </div>`;
  } else {
    filtered.forEach(expense => {
      const item = document.createElement('div');
      item.className = 'expense-item';

      const icon = document.createElement('div');
      icon.className = 'category-icon';
      icon.textContent = categoryIcons[expense.category] || '📌';

      const info = document.createElement('div');
      info.className = 'expense-info';
      const title = document.createElement('strong');
      title.textContent = expense.name;
      const details = document.createElement('span');
      details.textContent = `${expense.category} · ${new Date(`${expense.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
      info.append(title, details);

      const right = document.createElement('div');
      right.className = 'expense-right';
      const amount = document.createElement('strong');
      amount.textContent = formatMoney(expense.amount);
      const remove = document.createElement('button');
      remove.className = 'delete-button';
      remove.type = 'button';
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', `Delete ${expense.name}`);
      remove.addEventListener('click', () => deleteExpense(expense.id));
      right.append(amount, remove);

      item.append(icon, info, right);
      expenseList.appendChild(item);
    });
  }

  document.getElementById('shownCount').textContent =
    `${filtered.length} ${filtered.length === 1 ? 'expense' : 'expenses'}`;
  updateSummary();
}

function deleteExpense(id) {
  expenses = expenses.filter(expense => expense.id !== id);
  saveExpenses();
  displayExpenses();
}

form.addEventListener('submit', event => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!name || !Number.isFinite(amount) || amount <= 0 || !date) {
    formMessage.textContent = 'Please enter valid expense details.';
    return;
  }

  expenses.push({
    id: Date.now(),
    name,
    amount,
    category: categoryInput.value,
    date
  });

  saveExpenses();
  form.reset();
  dateInput.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');
  formMessage.textContent = 'Expense added successfully!';
  displayExpenses();

  setTimeout(() => {
    formMessage.textContent = '';
  }, 2500);
});

categoryFilter.addEventListener('change', displayExpenses);

document.getElementById('clearAll').addEventListener('click', () => {
  if (expenses.length === 0) return;
  if (confirm('Are you sure you want to delete all expenses?')) {
    expenses = [];
    saveExpenses();
    displayExpenses();
  }
});

displayExpenses();
