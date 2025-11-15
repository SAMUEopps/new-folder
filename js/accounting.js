/* =====  SAMPLE DATA  ===== */
/*const transactions = [
    { id: 1, date: '2023-10-15', description: 'Chemical Sales - Greenwood High', category: 'Sales', method: 'Bank Transfer', amount: 2450, type: 'income', status: 'completed' },
    { id: 2, date: '2023-10-14', description: 'Supplier Payment - ChemCorp', category: 'Supplies', method: 'Bank Transfer', amount: 1850, type: 'expense', status: 'completed' },
    { id: 3, date: '2023-10-13', description: 'Equipment Maintenance', category: 'Maintenance', method: 'Cash', amount: 320, type: 'expense', status: 'completed' },
    { id: 4, date: '2023-10-12', description: 'School Lab Equipment - Central Academy', category: 'Sales', method: 'M-Pesa', amount: 3820, type: 'income', status: 'completed' },
    { id: 5, date: '2023-10-11', description: 'Staff Salaries - October', category: 'Salaries', method: 'Bank Transfer', amount: 12500, type: 'expense', status: 'pending' },
    { id: 6, date: '2023-10-10', description: 'Utility Bills', category: 'Utilities', method: 'Bank Transfer', amount: 850, type: 'expense', status: 'completed' },
    { id: 7, date: '2023-10-09', description: 'Chemical Sales - Northside Secondary', category: 'Sales', method: 'M-Pesa', amount: 1560, type: 'income', status: 'completed' },
    { id: 8, date: '2023-10-08', description: 'Transport Costs', category: 'Transport', method: 'Cash', amount: 240, type: 'expense', status: 'completed' },
    { id: 9, date: '2023-10-07', description: 'Safety Equipment - Westwood School', category: 'Sales', method: 'Bank Transfer', amount: 2980, type: 'income', status: 'completed' },
    { id: 10, date: '2023-10-06', description: 'Raw Material Purchase', category: 'Supplies', method: 'Bank Transfer', amount: 4250, type: 'expense', status: 'completed' }
]; */
/* =====  LIVE DATA ARRAY  ===== */
let transactions = [];

/* =====  LOAD REAL DATA FROM API  ===== */
async function loadTransactions() {
    try {
        const res = await fetch("https://malexoffice-bkdt.onrender.com/api/transactions");
        const data = await res.json();

        // Adjust depending on your API response structure
        transactions = data.records || data.transactions || [];

        renderTransactions(transactions);
        updateDashboardTotals(transactions);
        updateCharts(transactions);
    } catch (err) {
        console.error("Failed to load transactions", err);
    }
}

/* =====  DOM SHORTCUTS  ===== */
const transactionsTableBody = document.getElementById('transactionsTableBody');
const transactionModal = document.getElementById('transactionModal');
const addTransactionBtn = document.getElementById('addTransactionBtn');
const closeModal = document.getElementById('closeModal');
const cancelTransaction = document.getElementById('cancelTransaction');
const saveTransaction = document.getElementById('saveTransaction');
const transactionForm = document.getElementById('transactionForm');
const typeFilter = document.getElementById('typeFilter');
const categoryFilter = document.getElementById('categoryFilter');
const dateFilter = document.getElementById('dateFilter');

/* =====  INITIALISATION  ===== */
document.addEventListener('DOMContentLoaded', () => {
   loadTransactions();
   setupEventListeners(); 
});

/* =====  TABLE RENDER  ===== */
function renderTransactions(list) {
    transactionsTableBody.innerHTML = '';
    list.forEach(tx => {
        const row = document.createElement('tr');
        const formattedDate = new Date(tx.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        const formattedAmount = (tx.type === 'income' ? '+' : '-') + 'Ksh ' + tx.amount.toLocaleString();

        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${tx.description}</td>
            <td>${tx.category}</td>
            <td>${tx.method}</td>
            <td class="transaction-amount ${tx.type}">${formattedAmount}</td>
            <td><span class="status-badge status-${tx.status}">${tx.status}</span></td>
            <td>
                <button class="btn btn-outline" style="padding:5px 10px;font-size:12px"><i class="fas fa-edit"></i></button>
                <button class="btn btn-outline" style="padding:5px 10px;font-size:12px;margin-left:5px"><i class="fas fa-trash"></i></button>
            </td>`;
        transactionsTableBody.appendChild(row);
    });
}

function updateDashboardTotals(list) {
    const totalIncome = list
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = list
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const profit = totalIncome - totalExpense;

    document.querySelector(".financial-card.income .financial-value").innerText =
        "KSh " + totalIncome.toLocaleString();

    document.querySelector(".financial-card.expense .financial-value").innerText =
        "KSh " + totalExpense.toLocaleString();

    document.querySelector(".financial-card.profit .financial-value").innerText =
        "KSh " + profit.toLocaleString();
}


/* =====  CHARTS  ===== */
/*function initCharts() {
    // Income vs Expense
    const ctx1 = document.getElementById('incomeExpenseChart').getContext('2d');
    new Chart(ctx1, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
            datasets: [
                {
                    label: 'Income',
                    data: [12000, 19000, 15000, 25000, 22000, 30000, 28000, 32000, 29000, 35000],
                    borderColor: '#4caf50',
                    backgroundColor: 'rgba(76,175,80,0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Expenses',
                    data: [8000, 12000, 10000, 18000, 15000, 22000, 20000, 24000, 21000, 25000],
                    borderColor: '#f44336',
                    backgroundColor: 'rgba(244,67,54,0.1)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' }, title: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: v => '$' + v.toLocaleString() }
                }
            }
        }
    });

    // Expense Breakdown
    const ctx2 = document.getElementById('expenseChart').getContext('2d');
    new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: ['Supplies', 'Salaries', 'Utilities', 'Maintenance', 'Transport', 'Other'],
            datasets: [{ data: [35, 40, 10, 8, 5, 2], backgroundColor: ['#1e88e5', '#1565c0', '#42a5f5', '#90caf9', '#bbdefb', '#e3f2fd'], borderWidth: 1 }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
}*/

let incomeExpenseChart;
let expenseChart;

function updateCharts(list) {
    const months = {};
    
    list.forEach(t => {
        const m = new Date(t.date).getMonth();
        if (!months[m]) months[m] = { income: 0, expense: 0 };
        months[m][t.type] += Number(t.amount);
    });

    // Prepare data
    const labels = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const incomeData = labels.map((_, i) => months[i]?.income || 0);
    const expenseData = labels.map((_, i) => months[i]?.expense || 0);

    // Destroy old instance if exists
    if (incomeExpenseChart) incomeExpenseChart.destroy();

    incomeExpenseChart = new Chart(
        document.getElementById("incomeExpenseChart"),
        {
            type: "line",
            data: {
                labels,
                datasets: [
                    {
                        label: "Income",
                        data: incomeData,
                        borderColor: "#4caf50",
                        backgroundColor: "rgba(76,175,80,0.15)",
                        fill: true,
                        tension: 0.3
                    },
                    {
                        label: "Expenses",
                        data: expenseData,
                        borderColor: "#f44336",
                        backgroundColor: "rgba(244,67,54,0.15)",
                        fill: true,
                        tension: 0.3
                    }
                ]
            }
        }
    );

    // EXPENSE BREAKDOWN
    const breakdown = {};
    list.filter(t => t.type === "expense").forEach(t => {
        breakdown[t.category] = (breakdown[t.category] || 0) + Number(t.amount);
    });

    if (expenseChart) expenseChart.destroy();

    expenseChart = new Chart(
        document.getElementById("expenseChart"),
        {
            type: "doughnut",
            data: {
                labels: Object.keys(breakdown),
                datasets: [
                    { data: Object.values(breakdown) }
                ]
            }
        }
    );
}


/* =====  EVENT LISTENERS  ===== */
function setupEventListeners() {
    addTransactionBtn.addEventListener('click', () => transactionModal.style.display = 'flex');
    closeModal.addEventListener('click', () => transactionModal.style.display = 'none');
    cancelTransaction.addEventListener('click', () => transactionModal.style.display = 'none');

    /*saveTransaction.addEventListener('click', () => {
        if (transactionForm.checkValidity()) {
            alert('Transaction added successfully!');
            transactionModal.style.display = 'none';
            transactionForm.reset();
        } else {
            alert('Please fill in all required fields');
        }
    });*/

    saveTransaction.addEventListener('click', async () => {
    if (!transactionForm.checkValidity()) {
        alert("Please fill in all required fields");
        return;
    }

    const payload = {
        type: document.getElementById('transactionType').value,
        date: document.getElementById('transactionDate').value,
        description: document.getElementById('transactionDescription').value,
        category: document.getElementById('transactionCategory').value,
        method: document.getElementById('transactionMethod').value,
        amount: Number(document.getElementById('transactionAmount').value),
        reference: document.getElementById('transactionReference').value || ""
    };

    try {
        const res = await fetch('https://malexoffice-bkdt.onrender.com/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (data.success) {
            alert("Transaction saved!");
            transactionModal.style.display = 'none';
            transactionForm.reset();
        } else {
            alert("Error saving transaction");
        }

    } catch (err) {
        console.error(err);
        alert("Network error");
    }
});


    typeFilter.addEventListener('change', filterTransactions);
    categoryFilter.addEventListener('change', filterTransactions);
    dateFilter.addEventListener('change', filterTransactions);
}

/* =====  FILTERS  ===== */
function filterTransactions() {
    const typeVal = typeFilter.value;
    const catVal = categoryFilter.value;
    const dateVal = dateFilter.value;

    //let filtered = transactions;
    let filtered = [...transactions];

    if (typeVal !== 'all') filtered = filtered.filter(t => t.type === typeVal);
    if (catVal !== 'all') filtered = filtered.filter(t => t.category === catVal);
    if (dateVal) filtered = filtered.filter(t => t.date === dateVal);

    renderTransactions(filtered);
}