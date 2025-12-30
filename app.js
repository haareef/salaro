// Global Variables
let currentData = {};
let mustExpenses = [];
let weeklyData = {};
let currentUser = null;
let weekPeriods = [];

// ==================== PAGE NAVIGATION ====================
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');

    if (pageId === 'homePage') {
        loadUserInfo();
        loadHistory();
    } else if (pageId === 'datePage') {
        initializeDatePage();
    } else if (pageId === 'mustExpensesPage') {
        loadMustExpensesData();
    } else if (pageId === 'weeklyPage') {
        loadWeeklyData();
    }
}

// ==================== AUTHENTICATION ====================
function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('forgotForm').style.display = 'none';
}

function showSignup() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
    document.getElementById('forgotForm').style.display = 'none';
}

function showForgotPassword() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('forgotForm').style.display = 'block';
}

function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const users = JSON.parse(localStorage.getItem('salaryUsers')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        alert('Login successful!');
        showPage('homePage');
    } else {
        alert('Invalid email or password!');
    }
}

function handleSignup(event) {
    event.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    const users = JSON.parse(localStorage.getItem('salaryUsers')) || [];

    if (users.find(u => u.email === email)) {
        alert('Email already registered!');
        return;
    }

    const newUser = {
        name,
        email,
        password
    };
    users.push(newUser);
    localStorage.setItem('salaryUsers', JSON.stringify(users));

    alert('Signup successful! Please login.');
    showLogin();

    document.getElementById('loginEmail').value = email;
    document.getElementById('loginPassword').value = password;
}

function handleForgotPassword(event) {
    event.preventDefault();
    const email = document.getElementById('forgotEmail').value;

    const users = JSON.parse(localStorage.getItem('salaryUsers')) || [];
    const user = users.find(u => u.email === email);

    if (user) {
        alert(`Password reset link sent to ${email}\n\nFor demo: Your password is: ${user.password}`);
        showLogin();
    } else {
        alert('Email not found!');
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        currentData = {};
        mustExpenses = [];
        weeklyData = {};
        showPage('authPage');
    }
}

// ==================== HOME PAGE ====================
function loadUserInfo() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        currentUser = user;
        document.getElementById('userName').textContent = user.name;
    }
}

function handleSalarySubmit(event) {
    event.preventDefault();
    const salary = parseFloat(document.getElementById('salaryInput').value);

    currentData = {
        salary: salary,
        timestamp: Date.now()
    };

    showPage('datePage');
}

function loadHistory() {
    if (!currentUser) return;

    const savedMonths = JSON.parse(localStorage.getItem(`savedMonths_${currentUser.email}`)) || [];
    const historyList = document.getElementById('historyList');

    if (savedMonths.length === 0) {
        historyList.innerHTML = '<p class="no-data">No saved months yet. Start by entering your salary above!</p>';
        return;
    }

    historyList.innerHTML = savedMonths.map((month, index) => `
        <div class="history-item">
            <div class="history-info">
                <h3>${month.monthLabel}</h3>
                <p>Salary: ₹${month.salary.toLocaleString()}</p>
                <p>Savings: ₹${month.totalSavings.toFixed(2)}</p>
            </div>
            <div class="history-actions">
                <button onclick="viewMonth(${index})" class="btn-view">View</button>
                <button onclick="editMonth(${index})" class="btn-edit">Edit</button>
                <button onclick="deleteMonth(${index})" class="btn-delete">Delete</button>
            </div>
        </div>
    `).join('');
}

function viewMonth(index) {
    const savedMonths = JSON.parse(localStorage.getItem(`savedMonths_${currentUser.email}`)) || [];
    currentData = savedMonths[index];
    weekPeriods = currentData.weekPeriods || [];
    displaySummary();

    document.querySelector('#summaryPage .action-buttons').innerHTML = `
        <button onclick="showPage('homePage'); loadHistory();" class="btn-primary">Back to Home</button>
    `;

    showPage('summaryPage');
}

function editMonth(index) {
    const savedMonths = JSON.parse(localStorage.getItem(`savedMonths_${currentUser.email}`)) || [];
    currentData = savedMonths[index];
    currentData.editIndex = index;

    mustExpenses = currentData.mustExpenses || [];
    weeklyData = currentData.weeklyData || {};
    weekPeriods = currentData.weekPeriods || [];

    document.getElementById('salaryInput').value = currentData.salary;
    showPage('datePage');
}

function deleteMonth(index) {
    if (confirm('Are you sure you want to delete this month?')) {
        const savedMonths = JSON.parse(localStorage.getItem(`savedMonths_${currentUser.email}`)) || [];
        savedMonths.splice(index, 1);
        localStorage.setItem(`savedMonths_${currentUser.email}`, JSON.stringify(savedMonths));
        loadHistory();
    }
}

// ==================== DATE SELECTION PAGE ====================
function initializeDatePage() {
    if (currentData.day) {
        document.getElementById('dayInput').value = currentData.day;
        document.getElementById('monthSelect').value = currentData.month;
        document.getElementById('yearInput').value = currentData.year;
    } else {
        const today = new Date();
        document.getElementById('dayInput').value = today.getDate();
        document.getElementById('monthSelect').value = today.getMonth();
        document.getElementById('yearInput').value = today.getFullYear();
    }
}

function handleDateSubmit(event) {
    event.preventDefault();

    const day = parseInt(document.getElementById('dayInput').value);
    const month = parseInt(document.getElementById('monthSelect').value);
    const year = parseInt(document.getElementById('yearInput').value);

    // Validate day
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    if (day > daysInMonth) {
        alert(`Invalid day! ${getMonthName(month)} ${year} has only ${daysInMonth} days.`);
        return;
    }

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const monthLabel = `${monthNames[month]} ${year}`;

    if (currentData.editIndex === undefined) {
        const savedMonths = JSON.parse(localStorage.getItem(`savedMonths_${currentUser.email}`)) || [];
        if (savedMonths.some(m => m.monthLabel === monthLabel)) {
            alert('This month is already saved! Please select a different month or edit the existing one.');
            return;
        }
    }

    currentData.day = day;
    currentData.month = month;
    currentData.year = year;
    currentData.monthLabel = monthLabel;

    calculateWeekPeriods(day, month, year);

    showPage('mustExpensesPage');
}

function getMonthName(monthIndex) {
    const names = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return names[monthIndex];
}

function calculateWeekPeriods(startDay, startMonth, startYear) {
    weekPeriods = [];

    const daysInMonth = new Date(startYear, startMonth + 1, 0).getDate();
    let currentDay = startDay;
    let currentMonth = startMonth;
    let currentYear = startYear;
    let weekNum = 1;

    // Calculate 4 weeks of 7 days each
    for (let i = 0; i < 4; i++) {
        const weekStart = currentDay;
        const weekStartMonth = currentMonth;
        const weekStartYear = currentYear;

        // Add 6 days to get the end day
        let endDay = currentDay + 6;
        let endMonth = currentMonth;
        let endYear = currentYear;

        if (endDay > daysInMonth) {
            endDay = endDay - daysInMonth;
            endMonth = (currentMonth + 1) % 12;
            if (endMonth === 0) endYear++;
        }

        weekPeriods.push({
            week: weekNum++,
            startDay: weekStart,
            startMonth: weekStartMonth,
            startYear: weekStartYear,
            endDay: endDay,
            endMonth: endMonth,
            endYear: endYear,
            days: 7
        });

        // Move to next week start
        currentDay = endDay + 1;
        currentMonth = endMonth;
        currentYear = endYear;

        if (currentDay > new Date(currentYear, currentMonth + 1, 0).getDate()) {
            currentDay = 1;
            currentMonth = (currentMonth + 1) % 12;
            if (currentMonth === 0) currentYear++;
        }
    }

    // Calculate 5th week (remaining days)
    const lastWeek = weekPeriods[weekPeriods.length - 1];
    const nextDay = lastWeek.endDay + 1;
    let nextMonth = lastWeek.endMonth;
    let nextYear = lastWeek.endYear;

    if (nextDay > new Date(nextYear, nextMonth + 1, 0).getDate()) {
        currentDay = 1;
        nextMonth = (nextMonth + 1) % 12;
        if (nextMonth === 0) nextYear++;
    } else {
        currentDay = nextDay;
    }

    // Calculate days until we reach the salary day again
    let remainingDays = 0;
    let tempDay = currentDay;
    let tempMonth = nextMonth;
    let tempYear = nextYear;

    while (true) {
        if (tempDay === startDay && tempMonth === ((startMonth + 1) % 12)) {
            break;
        }
        remainingDays++;
        tempDay++;
        if (tempDay > new Date(tempYear, tempMonth + 1, 0).getDate()) {
            tempDay = 1;
            tempMonth = (tempMonth + 1) % 12;
            if (tempMonth === 0) tempYear++;
        }
        if (remainingDays > 31) break; // Safety check
    }

    const week5EndDay = currentDay + remainingDays - 1;
    let week5EndMonth = nextMonth;
    let week5EndYear = nextYear;

    if (week5EndDay > new Date(week5EndYear, week5EndMonth + 1, 0).getDate()) {
        week5EndMonth = (nextMonth + 1) % 12;
        if (week5EndMonth === 0) week5EndYear++;
    }

    weekPeriods.push({
        week: 5,
        startDay: currentDay,
        startMonth: nextMonth,
        startYear: nextYear,
        endDay: week5EndDay > new Date(week5EndYear, week5EndMonth + 1, 0).getDate() ?
            new Date(week5EndYear, week5EndMonth + 1, 0).getDate() : week5EndDay,
        endMonth: week5EndMonth,
        endYear: week5EndYear,
        days: remainingDays
    });
}

// ==================== MUST EXPENSES PAGE ====================
function loadMustExpensesData() {
    if (!currentData.salary) {
        showPage('homePage');
        return;
    }

    document.getElementById('salaryDisplay').textContent = currentData.salary.toLocaleString();

    if (currentData.mustExpenses) {
        mustExpenses = currentData.mustExpenses;
    }

    updateMustExpensesList();
    updateMustSummary();
}

function addMustExpense(event) {
    event.preventDefault();

    const name = document.getElementById('mustExpenseName').value.trim();
    const amount = parseFloat(document.getElementById('mustExpenseAmount').value);

    const totalMust = mustExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    if (totalMust + amount > currentData.salary) {
        alert('Total must expenses cannot exceed your salary!');
        return;
    }

    mustExpenses.push({
        name,
        amount
    });

    document.getElementById('mustExpenseName').value = '';
    document.getElementById('mustExpenseAmount').value = '';

    updateMustExpensesList();
    updateMustSummary();
}

function removeMustExpense(index) {
    mustExpenses.splice(index, 1);
    updateMustExpensesList();
    updateMustSummary();
}

function updateMustExpensesList() {
    const list = document.getElementById('mustExpensesList');

    if (mustExpenses.length === 0) {
        list.innerHTML = '<p class="no-data">No expenses added yet</p>';
        return;
    }

    list.innerHTML = mustExpenses.map((exp, index) => `
        <div class="expense-item">
            <div class="expense-info">
                <strong>${exp.name}</strong>
                <span>₹${exp.amount.toLocaleString()}</span>
            </div>
            <button onclick="removeMustExpense(${index})" class="btn-remove">×</button>
        </div>
    `).join('');
}

function updateMustSummary() {
    const totalMust = mustExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = currentData.salary - totalMust;

    document.getElementById('totalMustExpenses').textContent = totalMust.toLocaleString();
    document.getElementById('remainingAmount').textContent = remaining.toLocaleString();
}

function goToWeekly() {
    const totalMust = mustExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = currentData.salary - totalMust;

    if (remaining <= 0) {
        alert('You must have some remaining amount after must expenses!');
        return;
    }

    currentData.mustExpenses = mustExpenses;
    currentData.totalMustExpenses = totalMust;
    currentData.remaining = remaining;

    showPage('weeklyPage');
}

// ==================== WEEKLY EXPENSES PAGE ====================
function loadWeeklyData() {
    if (!currentData.remaining) {
        showPage('homePage');
        return;
    }

    const totalRemaining = currentData.remaining;

    // Calculate budgets: 4 equal parts + 1 half part = 4.5 total parts
    const fullWeekBudget = totalRemaining / 4.5;
    const week5Budget = fullWeekBudget / 2;

    document.getElementById('totalRemaining').textContent = totalRemaining.toLocaleString();

    if (currentData.weeklyData) {
        weeklyData = currentData.weeklyData;
    } else {
        weeklyData = {};
        weekPeriods.forEach(period => {
            weeklyData[`week${period.week}`] = [];
        });
    }

    currentData.weekPeriods = weekPeriods;

    renderWeeks(fullWeekBudget, week5Budget);
}

function renderWeeks(fullBudget, week5Budget) {
    const container = document.getElementById('weeksContainer');

    container.innerHTML = weekPeriods.map(period => {
        const budget = period.week === 5 ? week5Budget : fullBudget;
        const weekKey = `week${period.week}`;

        return `
            <div class="week-box">
                <h2>Week ${period.week} (${formatDateRange(period)})</h2>
                <div class="week-summary">
                    <p>Budget: ₹<span id="${weekKey}Budget">${budget.toFixed(2)}</span></p>
                    <p>Spent: ₹<span id="${weekKey}Spent">0</span></p>
                    <p class="remaining">Remaining: ₹<span id="${weekKey}Remaining">${budget.toFixed(2)}</span></p>
                </div>
                <form onsubmit="addWeekExpense(event, ${period.week}, ${budget})">
                    <div class="form-row">
                        <input type="text" id="${weekKey}Name" placeholder="Expense name" required>
                        <input type="number" id="${weekKey}Amount" placeholder="Amount" required min="0" step="0.01">
                        <button type="submit" class="btn-add">Add</button>
                    </div>
                </form>
                <div id="${weekKey}List" class="week-expenses-list"></div>
            </div>
        `;
    }).join('');

    updateAllWeeks(fullBudget, week5Budget);
}

function formatDateRange(period) {
    const monthName = (m) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m];

    if (period.startMonth === period.endMonth) {
        return `${period.startDay}-${period.endDay} ${monthName(period.startMonth)}`;
    } else {
        return `${period.startDay} ${monthName(period.startMonth)} - ${period.endDay} ${monthName(period.endMonth)}`;
    }
}

function addWeekExpense(event, weekNum, budget) {
    event.preventDefault();

    const weekKey = `week${weekNum}`;
    const name = document.getElementById(`${weekKey}Name`).value.trim();
    const amount = parseFloat(document.getElementById(`${weekKey}Amount`).value);

    const currentSpent = (weeklyData[weekKey] || []).reduce((sum, exp) => sum + exp.amount, 0);

    if (currentSpent + amount > budget) {
        alert(`This expense exceeds Week ${weekNum} budget!`);
        return;
    }

    if (!weeklyData[weekKey]) weeklyData[weekKey] = [];
    weeklyData[weekKey].push({
        name,
        amount
    });

    document.getElementById(`${weekKey}Name`).value = '';
    document.getElementById(`${weekKey}Amount`).value = '';

    const fullBudget = parseFloat(document.getElementById('week1Budget').textContent);
    const week5Budget = fullBudget / 2;
    updateWeek(weekNum, weekNum === 5 ? week5Budget : fullBudget);
}

function removeWeekExpense(weekNum, index) {
    const weekKey = `week${weekNum}`;
    weeklyData[weekKey].splice(index, 1);

    const fullBudget = parseFloat(document.getElementById('week1Budget').textContent);
    const week5Budget = fullBudget / 2;
    updateWeek(weekNum, weekNum === 5 ? week5Budget : fullBudget);
}

function updateWeek(weekNum, budget) {
    const weekKey = `week${weekNum}`;
    const expenses = weeklyData[weekKey] || [];

    const spent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = budget - spent;

    document.getElementById(`${weekKey}Budget`).textContent = budget.toFixed(2);
    document.getElementById(`${weekKey}Spent`).textContent = spent.toFixed(2);
    document.getElementById(`${weekKey}Remaining`).textContent = remaining.toFixed(2);

    const list = document.getElementById(`${weekKey}List`);
    if (expenses.length === 0) {
        list.innerHTML = '<p class="no-data">No expenses added</p>';
    } else {
        list.innerHTML = expenses.map((exp, index) => `
            <div class="expense-item">
                <div class="expense-info">
                    <strong>${exp.name}</strong>
                    <span>₹${exp.amount.toLocaleString()}</span>
                </div>
                <button onclick="removeWeekExpense(${weekNum}, ${index})" class="btn-remove">×</button>
            </div>
        `).join('');
    }
}

function updateAllWeeks(fullBudget, week5Budget) {
    weekPeriods.forEach(period => {
        const budget = period.week === 5 ? week5Budget : fullBudget;
        updateWeek(period.week, budget);
    });
}

function goToSummary() {
    currentData.weeklyData = weeklyData;

    const totalRemaining = currentData.remaining;
    const fullWeekBudget = totalRemaining / 4.5;
    const week5Budget = fullWeekBudget / 2;

    currentData.weekBudgets = {};
    weekPeriods.forEach(period => {
        currentData.weekBudgets[`week${period.week}`] = period.week === 5 ? week5Budget : fullWeekBudget;
    });

    const totalWeeklySpent = Object.values(weeklyData).reduce((sum, week) => {
        return sum + week.reduce((s, exp) => s + exp.amount, 0);
    }, 0);
    currentData.totalSavings = currentData.remaining - totalWeeklySpent;

    displaySummary();

    document.querySelector('#summaryPage .action-buttons').innerHTML = `
        <button onclick="showPage('weeklyPage')" class="btn-secondary">Edit</button>
        <button onclick="saveMonth()" class="btn-primary">Save Month</button>
        <button onclick="goHome()" class="btn-secondary">Home</button>
    `;

    showPage('summaryPage');
}

// ==================== SUMMARY PAGE ====================
function displaySummary() {
    document.getElementById('monthLabel').textContent = currentData.monthLabel;
    document.getElementById('dateInfo').textContent =
        `Date: ${currentData.day}/${currentData.month + 1}/${currentData.year}`;

    document.getElementById('summSalary').textContent = currentData.salary.toLocaleString();

    const mustExpensesDiv = document.getElementById('mustExpensesSummary');
    mustExpensesDiv.innerHTML = currentData.mustExpenses.map(exp => `
        <div class="summary-item">
            <span>${exp.name}:</span>
            <span>₹${exp.amount.toLocaleString()}</span>
        </div>
    `).join('');

    const weeksSummary = document.getElementById('weeksSummaryContainer');
    weeksSummary.innerHTML = weekPeriods.map(period => {
        const weekKey = `week${period.week}`;
        const weekData = currentData.weeklyData[weekKey] || [];
        const budget = currentData.weekBudgets[weekKey];
        const spent = weekData.reduce((sum, exp) => sum + exp.amount, 0);
        const remaining = budget - spent;

        return `
            <div class="week-summary-box">
                <h4>Week ${period.week} (${formatDateRange(period)})</h4>
                ${weekData.length === 0 ? '<p class="no-data">No expenses</p>' : 
                    weekData.map(exp => `
                        <div class="summary-item">
                            <span>${exp.name}:</span>
                            <span>₹${exp.amount.toLocaleString()}</span>
                        </div>
                    `).join('')
                }
                <div class="week-total">
                    <span>Week ${period.week} Remaining:</span>
                    <strong>₹${remaining.toFixed(2)}</strong>
                </div>
            </div>
        `;
    }).join('');

    document.getElementById('totalSavings').textContent = currentData.totalSavings.toFixed(2);
}

function saveMonth() {
    const savedMonths = JSON.parse(localStorage.getItem(`savedMonths_${currentUser.email}`)) || [];

    if (currentData.editIndex !== undefined) {
        savedMonths[currentData.editIndex] = currentData;
        delete currentData.editIndex;
    } else {
        if (savedMonths.some(m => m.monthLabel === currentData.monthLabel)) {
            alert('This month is already saved!');
            return;
        }
        savedMonths.push(currentData);
    }

    localStorage.setItem(`savedMonths_${currentUser.email}`, JSON.stringify(savedMonths));

    alert('Month saved successfully!');
    goHome();
}

function goHome() {
    currentData = {};
    mustExpenses = [];
    weeklyData = {};
    weekPeriods = [];
    document.getElementById('salaryInput').value = '';
    showPage('homePage');
}

// ==================== INITIALIZE ====================
window.onload = function() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        showPage('homePage');
    } else {
        showPage('authPage');
    }
};