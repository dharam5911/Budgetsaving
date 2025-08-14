let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let budget = JSON.parse(localStorage.getItem('budget')) || {income:0, planned:0};
let savingsGoal = JSON.parse(localStorage.getItem('savingsGoal')) || {target:0, current:0};

function addExpense(){
    let amount = parseFloat(document.getElementById('expenseAmount').value);
    let category = document.getElementById('expenseCategory').value;
    let note = document.getElementById('expenseNote').value;
    if(isNaN(amount)) return alert('Enter valid amount');
    let expense = {amount, category, note, date: new Date().toISOString()};
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    document.getElementById('expenseAmount').value='';
    document.getElementById('expenseNote').value='';
    updateReports();
}

function saveBudget(){
    let income = parseFloat(document.getElementById('budgetIncome').value);
    let planned = parseFloat(document.getElementById('budgetPlanned').value);
    if(isNaN(income)||isNaN(planned)) return alert('Enter valid numbers');
    budget={income, planned};
    localStorage.setItem('budget', JSON.stringify(budget));
    updateBudgetInfo();
}

function saveSavingsGoal(){
    let target=parseFloat(document.getElementById('savingsTarget').value);
    if(isNaN(target)) return alert('Enter valid number');
    savingsGoal.target=target;
    localStorage.setItem('savingsGoal', JSON.stringify(savingsGoal));
    updateSavingsInfo();
}

function importCSV(){
    let file = document.getElementById('csvFile').files[0];
    if(!file) return alert('Select a CSV file');
    let reader = new FileReader();
    reader.onload = function(e){
        let lines = e.target.result.split('\n');
        let log='';
        for(let i=1;i<lines.length;i++){
            let cols = lines[i].split(',');
            if(cols.length<3) continue;
            let date=cols[0], desc=cols[1], amount=parseFloat(cols[2]);
            if(isNaN(amount)) continue;
            expenses.push({amount, category:'Other', note:desc, date});
            log+=`Added: ${date} - ${desc} - ${amount}\n`;
        }
        localStorage.setItem('expenses', JSON.stringify(expenses));
        document.getElementById('importLog').innerText=log;
        updateReports();
    }
    reader.readAsText(file);
}

function updateBudgetInfo(){
    let spent = expenses.reduce((a,b)=>a+b.amount,0);
    let left = budget.planned - spent;
    document.getElementById('budgetInfo').innerText = `Planned: $${budget.planned}, Spent: $${spent.toFixed(2)}, Left: $${left.toFixed(2)}`;
}

function updateSavingsInfo(){
    let spent = expenses.reduce((a,b)=>a+b.amount,0);
    savingsGoal.current = budget.income - spent;
    document.getElementById('savingsInfo').innerText = `Target: $${savingsGoal.target}, Current: $${savingsGoal.current.toFixed(2)}`;
}

function updateReports(){
    updateBudgetInfo();
    updateSavingsInfo();
    let ctx = document.getElementById('expenseChart').getContext('2d');
    let categories={};
    expenses.forEach(e=>{categories[e.category]=(categories[e.category]||0)+e.amount});
    let chartData={
        labels:Object.keys(categories),
        datasets:[{label:'Expenses', data:Object.values(categories), backgroundColor:['#FF6384','#36A2EB','#FFCE56','#8BC34A','#FF9800','#9C27B0','#607D8B']}]
    };
    if(window.expenseChart) window.expenseChart.destroy();
    window.expenseChart = new Chart(ctx, {type:'pie', data:chartData});
}

updateReports();