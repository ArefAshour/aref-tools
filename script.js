// ==========================================
// 1. Navigation & Tabs System
// ==========================================
function switchTab(tabName) {
  document.querySelectorAll('.tool-card').forEach(card => card.classList.add('hidden'));
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('bg-indigo-600', 'text-white');
    btn.classList.add('bg-slate-800', 'text-slate-400');
  });

  document.getElementById(`tool-${tabName}`).classList.remove('hidden');
  const activeBtn = document.getElementById(`btn-${tabName}`);
  activeBtn.classList.add('bg-indigo-600', 'text-white');
  activeBtn.classList.remove('bg-slate-800', 'text-slate-400');
}

// ==========================================
// 2. Password Generator Tool
// ==========================================
const pwdResult = document.getElementById('pwdResult');
const pwdLength = document.getElementById('pwdLength');
const lengthVal = document.getElementById('lengthVal');

pwdLength.addEventListener('input', (e) => {
  lengthVal.textContent = e.target.value;
  generatePassword();
});

function generatePassword() {
  const length = pwdLength.value;
  const hasUpper = document.getElementById('chkUpper').checked;
  const hasLower = document.getElementById('chkLower').checked;
  const hasNumbers = document.getElementById('chkNumbers').checked;
  const hasSymbols = document.getElementById('chkSymbols').checked;

  const upperStr = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowerStr = 'abcdefghijklmnopqrstuvwxyz';
  const numStr = '0123456789';
  const symStr = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let allowedChars = '';
  if (hasUpper) allowedChars += upperStr;
  if (hasLower) allowedChars += lowerStr;
  if (hasNumbers) allowedChars += numStr;
  if (hasSymbols) allowedChars += symStr;

  if (!allowedChars) {
    pwdResult.value = 'حدد خياراً واحداً على الأقل';
    updateStrength(0);
    return;
  }

  let pwd = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * allowedChars.length);
    pwd += allowedChars[randomIndex];
  }

  pwdResult.value = pwd;
  calculateStrength(pwd, allowedChars.length);
}

function calculateStrength(pwd, poolSize) {
  let score = pwd.length * Math.log2(poolSize || 1);
  let percent = Math.min(Math.floor((score / 120) * 100), 100);
  updateStrength(percent);
}

function updateStrength(percent) {
  const bar = document.getElementById('pwdStrengthBar');
  const text = document.getElementById('pwdStrengthText');
  bar.style.width = percent + '%';

  if (percent < 40) {
    bar.className = 'h-full bg-rose-500 transition-all duration-300';
    text.textContent = 'ضعيفة';
    text.className = 'font-bold text-rose-500';
  } else if (percent < 75) {
    bar.className = 'h-full bg-amber-500 transition-all duration-300';
    text.textContent = 'متوسطة';
    text.className = 'font-bold text-amber-500';
  } else {
    bar.className = 'h-full bg-emerald-500 transition-all duration-300';
    text.textContent = 'قوية جداً 🛡️';
    text.className = 'font-bold text-emerald-500';
  }
}

function copyPassword() {
  if (!pwdResult.value || pwdResult.value.includes('حدد')) return;
  navigator.clipboard.writeText(pwdResult.value);
  alert('تم نسخ كلمة السر إلى الحافظة!');
}

// ==========================================
// 3. Expense Calculator Tool (LocalStorage + Chart.js)
// ==========================================
let expenses = JSON.parse(localStorage.getItem('my_expenses')) || [];
let myChart = null;

function initChart() {
  const ctx = document.getElementById('expenseChart').getContext('2d');
  myChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: ['#f43f5e', '#3b82f6', '#eab308', '#a855f7', '#64748b']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8', font: { family: 'Cairo' } } }
      }
    }
  });
  updateExpenseUI();
}

function addExpense() {
  const name = document.getElementById('expName').value.trim();
  const amount = parseFloat(document.getElementById('expAmount').value);
  const category = document.getElementById('expCategory').value;

  if (!name || isNaN(amount) || amount <= 0) {
    alert('يرجى إدخال اسم ومبلغ صحيح');
    return;
  }

  expenses.push({ id: Date.now(), name, amount, category });
  localStorage.setItem('my_expenses', JSON.stringify(expenses));
  
  document.getElementById('expName').value = '';
  document.getElementById('expAmount').value = '';
  
  updateExpenseUI();
}

function updateExpenseUI() {
  const list = document.getElementById('expenseList');
  list.innerHTML = '';
  let total = 0;

  const categoryTotals = {};

  expenses.forEach((item) => {
    total += item.amount;
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;

    list.innerHTML += `
      <tr>
        <td class="p-3 font-semibold text-white">${item.name}</td>
        <td class="p-3"><span class="bg-slate-800 px-2 py-1 rounded text-xs">${item.category}</span></td>
        <td class="p-3 text-emerald-400 font-bold">${item.amount} ج.م</td>
        <td class="p-3 text-center">
          <button onclick="deleteExpense(${item.id})" class="text-rose-400 hover:text-rose-600"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `;
  });

  document.getElementById('totalAmount').textContent = `${total.toLocaleString()} ج.م`;

  // Update Chart
  myChart.data.labels = Object.keys(categoryTotals);
  myChart.data.datasets[0].data = Object.values(categoryTotals);
  myChart.update();
}

function deleteExpense(id) {
  expenses = expenses.filter(i => i.id !== id);
  localStorage.setItem('my_expenses', JSON.stringify(expenses));
  updateExpenseUI();
}

function clearExpenses() {
  if (confirm('هل أنت تأكد من حذف كل البيانات؟')) {
    expenses = [];
    localStorage.removeItem('my_expenses');
    updateExpenseUI();
  }
}

// ==========================================
// 4. Simple Photo Editor (Canvas API)
// ==========================================
const imageLoader = document.getElementById('imageLoader');
const dropZone = document.getElementById('dropZone');
const canvas = document.getElementById('imageCanvas');
const ctx = canvas.getContext('2d');
let currentImage = null;
let currentFilter = 'none';

dropZone.addEventListener('click', () => imageLoader.click());

imageLoader.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) loadImage(file);
});

function loadImage(file) {
  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      currentImage = img;
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.classList.remove('hidden');
      dropZone.classList.add('hidden');
      applyImageTransformations();
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

document.getElementById('brightness').addEventListener('input', applyImageTransformations);

function setFilter(filterType) {
  currentFilter = filterType;
  applyImageTransformations();
}

function applyImageTransformations() {
  if (!currentImage) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const brightnessVal = document.getElementById('brightness').value;
  
  let filterStr = `brightness(${brightnessVal}%)`;
  if (currentFilter === 'grayscale') filterStr += ' grayscale(100%)';
  if (currentFilter === 'sepia') filterStr += ' sepia(100%)';
  if (currentFilter === 'invert') filterStr += ' invert(100%)';

  ctx.filter = filterStr;
  ctx.drawImage(currentImage, 0, 0);
}

function cropSquare() {
  if (!currentImage) return;
  const size = Math.min(canvas.width, canvas.height);
  const startX = (canvas.width - size) / 2;
  const startY = (canvas.height - size) / 2;

  const imgData = ctx.getImageData(startX, startY, size, size);
  canvas.width = size;
  canvas.height = size;
  ctx.putImageData(imgData, 0, 0);
}

function downloadImage() {
  if (!currentImage) return;
  const link = document.createElement('a');
  link.download = 'edited-image.png';
  link.href = canvas.toDataURL();
  link.click();
}

// Initial Calls
generatePassword();
initChart();