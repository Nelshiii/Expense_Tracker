/* =========================================================
   EXPENSE TRACKER — UPDATED JAVASCRIPT
   Keeps the original localStorage keys and financial rules.
========================================================= */

const STORAGE_KEYS = {
  transactions: "expenseTrackerTransactions",
  startingBalance: "expenseTrackerStartingBalance",
  monthlyBudget: "expenseTrackerMonthlyBudget",
  categoryBudgets: "expenseTrackerCategoryBudgets",
  darkMode: "expenseTrackerDarkMode"
};

const CATEGORY_META = {
  Food: { color: "#e67e22", icon: "food" },
  Transportation: { color: "#3b82f6", icon: "transport" },
  Shopping: { color: "#a855f7", icon: "shopping" },
  Bills: { color: "#ef4444", icon: "bills" },
  Entertainment: { color: "#ec4899", icon: "entertainment" },
  Health: { color: "#14b8a6", icon: "health" },
  Education: { color: "#6366f1", icon: "education" },
  Salary: { color: "#16a673", icon: "salary" },
  Other: { color: "#64748b", icon: "other" }
};

const ICONS = {
  food: '<svg viewBox="0 0 24 24"><path d="M6 3v7M9 3v7M6 7h3M7.5 10v11M17 3v18M17 3c-2 2-3 4-3 7h3"/></svg>',
  transport: '<svg viewBox="0 0 24 24"><path d="M5 16V8l2-3h10l2 3v8M5 12h14M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM16.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/></svg>',
  shopping: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
  bills: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  entertainment: '<svg viewBox="0 0 24 24"><path d="M4 8h16v11H4zM8 8l2-4h4l2 4M9 12l6 3-6 3z"/></svg>',
  health: '<svg viewBox="0 0 24 24"><path d="M12 20S4 15.5 4 9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 6.5-6 10-6 10Z"/><path d="M12 9v6M9 12h6"/></svg>',
  education: '<svg viewBox="0 0 24 24"><path d="m3 9 9-5 9 5-9 5zM6 11v5c3 2 9 2 12 0v-5"/><path d="M21 9v7"/></svg>',
  salary: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 6V4h8v2M12 10v5M10 12h4"/></svg>',
  other: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M9 12h.01M12 12h.01M15 12h.01"/></svg>'
};

function readStoredJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch { return fallback; }
}

let transactions = readStoredJSON(STORAGE_KEYS.transactions, []);
let startingBalance = Number(localStorage.getItem(STORAGE_KEYS.startingBalance)) || 0;
let monthlyBudget = Number(localStorage.getItem(STORAGE_KEYS.monthlyBudget)) || 0;
let categoryBudgets = readStoredJSON(STORAGE_KEYS.categoryBudgets, {});
if (!Array.isArray(transactions)) transactions = [];
if (!categoryBudgets || typeof categoryBudgets !== "object" || Array.isArray(categoryBudgets)) categoryBudgets = {};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-PH", { style:"currency", currency:"PHP", minimumFractionDigits:2, maximumFractionDigits:2 }).format(Number(amount) || 0);
}
function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-PH", { month:"short", day:"numeric", year:"numeric" });
}
function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value == null ? "" : String(value);
  return div.innerHTML;
}
function saveTransactions(){localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));}
function saveStartingBalance(){localStorage.setItem(STORAGE_KEYS.startingBalance, String(startingBalance));}
function saveMonthlyBudget(){localStorage.setItem(STORAGE_KEYS.monthlyBudget, String(monthlyBudget));}
function saveCategoryBudgets(){localStorage.setItem(STORAGE_KEYS.categoryBudgets, JSON.stringify(categoryBudgets));}
/* Money input helpers — display commas while keeping numeric calculations unchanged */
function parseMoney(value){
  const cleaned=String(value??"").replace(/,/g,"").trim();
  return Number(cleaned);
}
function formatMoneyInputValue(value){
  let raw=String(value??"").replace(/,/g,"").replace(/[^0-9.]/g,"");
  if(raw==="") return "";
  const firstDot=raw.indexOf(".");
  if(firstDot!==-1){
    raw=raw.slice(0,firstDot)+"."+raw.slice(firstDot+1).replace(/\./g,"");
  }
  let [whole,decimal]=raw.split(".");
  whole=whole.replace(/^0+(?=\d)/,"");
  whole=whole.replace(/\B(?=(\d{3})+(?!\d))/g,",");
  return decimal!==undefined ? `${whole}.${decimal}` : whole;
}
function setupMoneyInput(id){
  const input=document.getElementById(id);
  if(!input) return;
  input.addEventListener("input",()=>{
    const start=input.selectionStart;
    const before=input.value;
    const unformattedBefore=before.slice(0,start).replace(/,/g,"");
    input.value=formatMoneyInputValue(before);
    const target=unformattedBefore.length;
    let count=0;
    for(let i=0;i<input.value.length;i++){
      if(input.value[i]!==",") count++;
      if(count>=target){ input.setSelectionRange(i+1,i+1); break; }
    }
  });
  input.addEventListener("blur",()=>{
    if(input.value.trim()!=="") input.value=formatMoneyInputValue(input.value);
  });
}
setupMoneyInput("transactionAmount");
setupMoneyInput("overallBudgetInput");
setupMoneyInput("categoryBudgetAmount");
setupMoneyInput("startingBalanceInput");


/* Financial calculations — intentionally consistent across dashboard, budgets and reports. */
function getTotalIncome(){return transactions.filter(t=>t.type==="income").reduce((sum,t)=>sum+Number(t.amount||0),0);}
function getTotalExpenses(){return transactions.filter(t=>t.type==="expense").reduce((sum,t)=>sum+Number(t.amount||0),0);}
function getTotalBalance(){return Number(startingBalance||0)+getTotalIncome()-getTotalExpenses();}
function getSavings(){return getTotalBalance();}
function getEffectiveBudget(){return Number(monthlyBudget||0);}
function getAvailableMoney(){return Number(startingBalance||0)+getTotalIncome();}

function getCategoryMeta(category){return CATEGORY_META[category] || CATEGORY_META.Other;}
function categoryBadge(category){
  const name = category || "Other";
  const meta = getCategoryMeta(name);
  const icon = ICONS[meta.icon] || ICONS.other;
  return `<span class="category-badge" style="--category-color:${meta.color}"><span class="category-icon">${icon}</span>${escapeHTML(name)}</span>`;
}
function categoryDot(category){
  const meta=getCategoryMeta(category);
  return `<span class="legend-dot" style="--category-color:${meta.color}" aria-hidden="true"></span>`;
}

const navItems=document.querySelectorAll(".nav-item");
const pages=document.querySelectorAll(".page");
const pageTitle=document.getElementById("pageTitle");
const pageSubtitle=document.getElementById("pageSubtitle");
const pageInformation={
  dashboard:{title:"Dashboard",subtitle:"Here's your financial overview."},
  transactions:{title:"Transactions",subtitle:"Manage your income and expenses."},
  budgets:{title:"Budgets",subtitle:"Set spending limits and stay on track."},
  reports:{title:"Reports",subtitle:"Understand your financial activity."},
  settings:{title:"Settings",subtitle:"Manage your account and preferences."}
};

function showPage(pageName){
  pages.forEach(page=>page.classList.remove("active"));
  document.getElementById(`${pageName}Page`)?.classList.add("active");
  navItems.forEach(item=>item.classList.toggle("active",item.dataset.page===pageName));
  if(pageInformation[pageName]){
    if(pageTitle) pageTitle.textContent=pageInformation[pageName].title;
    if(pageSubtitle) pageSubtitle.textContent=pageInformation[pageName].subtitle;
  }
  if(pageName==="dashboard") updateDashboard();
  if(pageName==="transactions") renderTransactions();
  if(pageName==="budgets") updateBudgetPage();
  if(pageName==="reports") updateReports();
  if(pageName==="settings") loadSettings();
}
navItems.forEach(item=>item.addEventListener("click",()=>showPage(item.dataset.page)));
document.querySelectorAll("[data-page-link]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.pageLink)));

function updateDashboard(){
  const income=getTotalIncome(), expenses=getTotalExpenses(), balance=getTotalBalance();
  document.getElementById("totalBalance")?.replaceChildren(document.createTextNode(formatCurrency(balance)));
  document.getElementById("totalIncome")?.replaceChildren(document.createTextNode(formatCurrency(income)));
  document.getElementById("totalExpenses")?.replaceChildren(document.createTextNode(formatCurrency(expenses)));
  document.getElementById("totalSavings")?.replaceChildren(document.createTextNode(formatCurrency(getSavings())));
  updateDashboardBudget(); renderSpendingOverview(); renderRecentTransactions();
}

function getCurrentMonthExpenses(){
  const now=new Date();
  return transactions.filter(t=>t.type==="expense"&&t.date).filter(t=>{
    const date=new Date(`${t.date}T00:00:00`);
    return !Number.isNaN(date.getTime())&&date.getFullYear()===now.getFullYear()&&date.getMonth()===now.getMonth();
  }).reduce((sum,t)=>sum+Number(t.amount||0),0);
}
function getCurrentMonthCategoryExpenses(category){
  const now=new Date();
  return transactions.filter(t=>t.type==="expense"&&t.category===category&&t.date).filter(t=>{
    const date=new Date(`${t.date}T00:00:00`);
    return !Number.isNaN(date.getTime())&&date.getFullYear()===now.getFullYear()&&date.getMonth()===now.getMonth();
  }).reduce((sum,t)=>sum+Number(t.amount||0),0);
}

function updateDashboardBudget(){
  const spent=getCurrentMonthExpenses(), budget=getEffectiveBudget(), remaining=budget-spent;
  const rawPercent=budget>0?(spent/budget)*100:0, progress=Math.min(Math.max(rawPercent,0),100);
  const spentEl=document.getElementById("dashboardBudgetSpent"), totalEl=document.getElementById("dashboardBudgetTotal"), remEl=document.getElementById("dashboardBudgetRemaining"), pctEl=document.getElementById("dashboardBudgetPercent"), bar=document.getElementById("dashboardBudgetProgress");
  if(spentEl) spentEl.textContent=formatCurrency(spent); if(totalEl) totalEl.textContent=formatCurrency(budget); if(remEl) remEl.textContent=`${formatCurrency(remaining)} remaining`; if(pctEl) pctEl.textContent=`${Math.round(progress)}% used`; if(bar) bar.style.width=`${progress}%`;
}

function renderSpendingOverview(){
  const container=document.getElementById("spendingOverview"); if(!container) return;
  const expenses=transactions.filter(t=>t.type==="expense");
  const total=expenses.reduce((sum,t)=>sum+Number(t.amount||0),0);
  if(!expenses.length){container.innerHTML=`<div class="empty-state"><strong>No expenses yet</strong>Add a transaction to see your spending overview.</div>`;return;}
  const categories={};
  expenses.forEach(t=>{const category=t.category||"Other";categories[category]=(categories[category]||0)+Number(t.amount||0);});
  const sorted=Object.entries(categories).sort((a,b)=>b[1]-a[1]);
  let current=0; const segments=[];
  sorted.forEach(([category,amount])=>{const start=(current/total)*100; current+=amount; const end=(current/total)*100; segments.push(`${getCategoryMeta(category).color} ${start}% ${end}%`);});
  const gradient=segments.join(", ");
  const legendHTML=sorted.slice(0,6).map(([category,amount])=>{
    const percentage=total>0?(amount/total)*100:0;
    return `<div class="legend-item"><div class="legend-name">${categoryDot(category)}${categoryBadge(category)}</div><strong>${Math.round(percentage)}%</strong></div>`;
  }).join("");
  container.innerHTML=`<div class="spending-chart" style="--spending-gradient:conic-gradient(${gradient})"><div class="chart-center"><strong>${formatCurrency(total)}</strong><span>Spent</span></div></div><div class="spending-legend">${legendHTML}</div>`;
}

function renderRecentTransactions(){
  const tbody=document.getElementById("recentTransactions"); if(!tbody) return;
  const recent=[...transactions].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
  if(!recent.length){tbody.innerHTML=`<tr><td colspan="5" class="empty-state"><strong>No transactions yet</strong>Add your first transaction.</td></tr>`;return;}
  tbody.innerHTML=recent.map(t=>{
    const amount=Number(t.amount||0), income=t.type==="income";
    return `<tr><td>${escapeHTML(t.description)}</td><td>${categoryBadge(t.category||"Other")}</td><td>${formatDate(t.date)}</td><td><span class="type-badge ${income?"type-income":"type-expense"}">${income?"Income":"Expense"}</span></td><td class="${income?"amount-income":"amount-expense"}">${income?"+":"-"}${formatCurrency(amount)}</td></tr>`;
  }).join("");
}

function renderTransactions(){
  const tbody=document.getElementById("transactionsTable"); if(!tbody) return;
  const search=(document.getElementById("transactionSearch")?.value||"").trim().toLowerCase();
  const typeFilter=document.getElementById("transactionTypeFilter")?.value||"all";
  const categoryFilter=document.getElementById("transactionCategoryFilter")?.value||"all";
  const filtered=[...transactions].filter(t=>{
    const desc=String(t.description||"").toLowerCase(), category=String(t.category||"").toLowerCase();
    return (desc.includes(search)||category.includes(search))&&(typeFilter==="all"||t.type===typeFilter)&&(categoryFilter==="all"||t.category===categoryFilter);
  }).sort((a,b)=>new Date(b.date)-new Date(a.date));
  if(!filtered.length){tbody.innerHTML=`<tr><td colspan="6" class="empty-state"><strong>No matching transactions</strong>Try changing your search or filters.</td></tr>`;updateCategoryFilter();return;}
  tbody.innerHTML=filtered.map(t=>{
    const amount=Number(t.amount||0), income=t.type==="income";
    return `<tr><td>${escapeHTML(t.description)}</td><td>${categoryBadge(t.category||"Other")}</td><td>${formatDate(t.date)}</td><td><span class="type-badge ${income?"type-income":"type-expense"}">${income?"Income":"Expense"}</span></td><td class="${income?"amount-income":"amount-expense"}">${income?"+":"-"}${formatCurrency(amount)}</td><td><button class="action-button delete-transaction" data-id="${escapeHTML(t.id)}" title="Delete" aria-label="Delete transaction">×</button></td></tr>`;
  }).join("");
  tbody.querySelectorAll(".delete-transaction").forEach(button=>button.addEventListener("click",()=>deleteTransaction(button.dataset.id)));
  updateCategoryFilter();
}
function updateCategoryFilter(){
  const select=document.getElementById("transactionCategoryFilter"); if(!select) return;
  const current=select.value;
  const categories=[...new Set(transactions.map(t=>t.category).filter(Boolean))].sort();
  select.innerHTML=`<option value="all">All Categories</option>`+categories.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  select.value=categories.includes(current)?current:"all";
}
function deleteTransaction(id){
  if(!confirm("Delete this transaction?")) return;
  transactions=transactions.filter(t=>String(t.id)!==String(id)); saveTransactions(); updateAll();
}

/* Transaction modal */
const transactionModal=document.getElementById("transactionModal");
function localToday(){const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().split("T")[0];}
function openTransactionModal(){
  if(!transactionModal) return;
  const form=document.getElementById("transactionForm"); form?.reset();
  transactionModal.classList.add("show");
  const dateInput=document.getElementById("transactionDate"); if(dateInput) dateInput.value=localToday();
  setTimeout(()=>document.getElementById("transactionDescription")?.focus(),50);
}
function closeTransactionModal(){transactionModal?.classList.remove("show");}
document.getElementById("dashboardAddTransaction")?.addEventListener("click",openTransactionModal);
document.getElementById("transactionsAddButton")?.addEventListener("click",openTransactionModal);
document.getElementById("closeTransactionModal")?.addEventListener("click",closeTransactionModal);
document.getElementById("cancelTransaction")?.addEventListener("click",closeTransactionModal);
transactionModal?.addEventListener("click",e=>{if(e.target===transactionModal)closeTransactionModal();});

document.getElementById("transactionForm")?.addEventListener("submit",e=>{
  e.preventDefault();
  const type=document.querySelector('input[name="transactionType"]:checked')?.value||"expense";
  const description=document.getElementById("transactionDescription")?.value.trim()||"";
  const amount=parseMoney(document.getElementById("transactionAmount")?.value);
  const category=document.getElementById("transactionCategory")?.value||"Other";
  const date=document.getElementById("transactionDate")?.value||"";
  const notes=document.getElementById("transactionNotes")?.value.trim()||"";
  if(!description||!Number.isFinite(amount)||amount<=0||!date){alert("Please complete all required fields.");return;}
  transactions.push({id:Date.now().toString()+Math.random().toString(36).slice(2,8),type,description,amount,category,date,notes});
  saveTransactions(); e.target.reset(); closeTransactionModal(); updateAll();
});

/* Overall budget */
const overallBudgetEditor=document.getElementById("overallBudgetEditor");
document.getElementById("editOverallBudget")?.addEventListener("click",()=>{const input=document.getElementById("overallBudgetInput");if(input)input.value=formatMoneyInputValue(monthlyBudget||"");overallBudgetEditor?.classList.add("show");input?.focus();});
document.getElementById("cancelOverallBudget")?.addEventListener("click",()=>overallBudgetEditor?.classList.remove("show"));
document.getElementById("saveOverallBudget")?.addEventListener("click",()=>{
  const raw=document.getElementById("overallBudgetInput")?.value.trim()||""; const amount=parseMoney(raw);
  if(raw===""||!Number.isFinite(amount)||amount<0){alert("Please enter a valid budget amount.");return;}
  monthlyBudget=amount; saveMonthlyBudget(); overallBudgetEditor?.classList.remove("show"); updateAll();
});

/* Category budgets */
const categoryBudgetModal=document.getElementById("categoryBudgetModal");
document.getElementById("addCategoryBudget")?.addEventListener("click",()=>categoryBudgetModal?.classList.add("show"));
function closeCategoryBudgetModal(){categoryBudgetModal?.classList.remove("show");}
document.getElementById("closeCategoryBudgetModal")?.addEventListener("click",closeCategoryBudgetModal);
document.getElementById("cancelCategoryBudget")?.addEventListener("click",closeCategoryBudgetModal);
categoryBudgetModal?.addEventListener("click",e=>{if(e.target===categoryBudgetModal)closeCategoryBudgetModal();});
document.getElementById("categoryBudgetForm")?.addEventListener("submit",e=>{
  e.preventDefault(); const category=document.getElementById("categoryBudgetCategory")?.value||""; const amount=parseMoney(document.getElementById("categoryBudgetAmount")?.value);
  if(!category||!Number.isFinite(amount)||amount<=0){alert("Please enter a valid budget amount.");return;}
  categoryBudgets[category]=amount; saveCategoryBudgets(); e.target.reset(); closeCategoryBudgetModal(); updateBudgetPage();
});
function renderCategoryBudgets(){
  const container=document.getElementById("categoryBudgetGrid"); if(!container)return;
  const entries=Object.entries(categoryBudgets);
  if(!entries.length){container.innerHTML=`<div class="card empty-state" style="grid-column:1/-1"><strong>No category budgets</strong>Create budgets for specific spending categories.</div>`;return;}
  container.innerHTML=entries.map(([category,budget])=>{
    const spent=getCurrentMonthCategoryExpenses(category), numericBudget=Number(budget||0), remaining=numericBudget-spent;
    const raw=numericBudget>0?(spent/numericBudget)*100:0, percent=Math.min(Math.max(raw,0),100);
    return `<div class="category-budget-card" style="--category-color:${getCategoryMeta(category).color}"><div class="category-budget-top"><h4>${categoryBadge(category)}</h4><button class="delete-category-budget" data-category="${escapeHTML(category)}" title="Delete" aria-label="Delete category budget">×</button></div><div class="category-budget-numbers"><div><span>Spent this month</span><strong>${formatCurrency(spent)}</strong></div><div><span>Budget</span><strong>${formatCurrency(numericBudget)}</strong></div></div><div class="progress-track"><div class="progress-bar" style="width:${percent}%"></div></div><div class="budget-progress-info"><span>${Math.round(percent)}% used</span><span>${formatCurrency(remaining)} left</span></div></div>`;
  }).join("");
  container.querySelectorAll(".delete-category-budget").forEach(btn=>btn.addEventListener("click",()=>deleteCategoryBudget(btn.dataset.category)));
}
function deleteCategoryBudget(category){if(!confirm(`Delete the ${category} budget?`))return;delete categoryBudgets[category];saveCategoryBudgets();updateBudgetPage();}
function updateBudgetPage(){
  const spent=getCurrentMonthExpenses(), budget=getEffectiveBudget(), remaining=budget-spent, raw=budget>0?(spent/budget)*100:0, percent=Math.min(Math.max(raw,0),100);
  document.getElementById("budgetTotal")?.replaceChildren(document.createTextNode(formatCurrency(budget)));
  document.getElementById("budgetSpent")?.replaceChildren(document.createTextNode(formatCurrency(spent)));
  document.getElementById("budgetRemaining")?.replaceChildren(document.createTextNode(formatCurrency(remaining)));
  document.getElementById("budgetPercent")?.replaceChildren(document.createTextNode(`${Math.round(percent)}% used`));
  const bar=document.getElementById("budgetProgress");if(bar)bar.style.width=`${percent}%`;
  renderCategoryBudgets();
}

/* Reports */
function updateReports(){
  const expenses=transactions.filter(t=>t.type==="expense"), income=getTotalIncome(), totalExpenses=getTotalExpenses();
  const averageExpense=expenses.length?totalExpenses/expenses.length:0, highestExpense=expenses.reduce((max,t)=>Math.max(max,Number(t.amount||0)),0);
  document.getElementById("reportTransactions")?.replaceChildren(document.createTextNode(transactions.length));
  document.getElementById("reportAverageExpense")?.replaceChildren(document.createTextNode(formatCurrency(averageExpense)));
  document.getElementById("reportHighestExpense")?.replaceChildren(document.createTextNode(formatCurrency(highestExpense)));
  document.getElementById("reportStartingBalance")?.replaceChildren(document.createTextNode(formatCurrency(startingBalance)));
  document.getElementById("reportIncome")?.replaceChildren(document.createTextNode(formatCurrency(income)));
  document.getElementById("reportExpenses")?.replaceChildren(document.createTextNode(formatCurrency(totalExpenses)));
  document.getElementById("reportBalance")?.replaceChildren(document.createTextNode(formatCurrency(getTotalBalance())));
  renderReportCategories();
}
function renderReportCategories(){
  const container=document.getElementById("reportCategories");if(!container)return;
  const totals={};transactions.filter(t=>t.type==="expense").forEach(t=>{const c=t.category||"Other";totals[c]=(totals[c]||0)+Number(t.amount||0);});
  const total=getTotalExpenses(), entries=Object.entries(totals).sort((a,b)=>b[1]-a[1]);
  if(!entries.length){container.innerHTML=`<div class="empty-state"><strong>No expense data</strong>Add expenses to generate a report.</div>`;return;}
  container.innerHTML=entries.map(([category,amount])=>{const percent=total>0?(amount/total)*100:0;return `<div class="report-category"><div class="report-category-header"><span>${categoryBadge(category)}</span><strong>${formatCurrency(amount)}</strong></div><div class="progress-track"><div class="progress-bar" style="width:${percent}%"></div></div></div>`;}).join("");
}

/* Settings / theme */
function loadSettings(){const input=document.getElementById("startingBalanceInput");if(input)input.value=formatMoneyInputValue(startingBalance||"");}
document.getElementById("saveStartingBalance")?.addEventListener("click",()=>{
  const raw=document.getElementById("startingBalanceInput")?.value.trim()||"", amount=parseMoney(raw);
  if(raw===""||!Number.isFinite(amount)||amount<0){alert("Please enter a valid starting balance.");return;}
  startingBalance=amount;saveStartingBalance();updateAll();alert("Starting balance saved successfully.");
});
function updateThemeIcon(){
  const btn=document.getElementById("themeToggle");if(!btn)return;
  const dark=document.body.classList.contains("dark");
  btn.innerHTML=dark?'<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z"/></svg>';
  btn.title=dark?"Switch to light mode":"Switch to dark mode";btn.setAttribute("aria-label",btn.title);
}
function loadDarkMode(){const enabled=localStorage.getItem(STORAGE_KEYS.darkMode)==="true";document.body.classList.toggle("dark",enabled);updateThemeIcon();}
document.getElementById("themeToggle")?.addEventListener("click",()=>{
  const enabled=!document.body.classList.contains("dark");
  document.body.classList.add("theme-switching");
  document.body.classList.toggle("dark",enabled);
  localStorage.setItem(STORAGE_KEYS.darkMode,String(enabled));
  updateThemeIcon();
  setTimeout(()=>document.body.classList.remove("theme-switching"),450);
});

document.getElementById("clearDataButton")?.addEventListener("click",()=>{
  if(!confirm("Are you sure you want to clear all transactions, budgets, and account data?"))return;
  Object.values(STORAGE_KEYS).forEach(key=>localStorage.removeItem(key));
  transactions=[];startingBalance=0;monthlyBudget=0;categoryBudgets={};loadDarkMode();updateAll();
});

/* Filters */
document.getElementById("transactionSearch")?.addEventListener("input",renderTransactions);
document.getElementById("transactionTypeFilter")?.addEventListener("change",renderTransactions);
document.getElementById("transactionCategoryFilter")?.addEventListener("change",renderTransactions);

document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;closeTransactionModal();closeCategoryBudgetModal();overallBudgetEditor?.classList.remove("show");});

function updateAll(){updateDashboard();renderTransactions();updateBudgetPage();updateReports();loadSettings();}

loadDarkMode();updateAll();
