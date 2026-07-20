"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeDollarSign,
  Banknote,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  CreditCard,
  Download,
  LayoutDashboard,
  LockKeyhole,
  PiggyBank,
  Plus,
  ReceiptText,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  WalletCards,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type TransactionType = "income" | "expense";

type Account = {
  id: string;
  name: string;
  type: string;
  balance: number;
  color: string;
};

type Transaction = {
  id: string;
  type: TransactionType;
  category: string;
  merchant: string;
  amount: number;
  date: string;
  accountId: string;
};

type Budget = {
  id: string;
  category: string;
  limit: number;
  color: string;
};

const storageKey = "gastia-state-v2";

const initialAccounts: Account[] = [
  { id: "acc-bank", name: "Banco principal", type: "Cuenta bancaria", balance: 184250, color: "#2563eb" },
  { id: "acc-cash", name: "Efectivo", type: "Caja diaria", balance: 39200, color: "#14b8a6" },
  { id: "acc-card", name: "Tarjeta Visa", type: "Credito", balance: -62100, color: "#ef6f53" },
];

const initialTransactions: Transaction[] = [
  { id: "tx-1", type: "income", category: "Sueldo", merchant: "ACME Studio", amount: 320000, date: "2026-07-10", accountId: "acc-bank" },
  { id: "tx-2", type: "expense", category: "Alquiler", merchant: "Departamento", amount: 140000, date: "2026-07-05", accountId: "acc-bank" },
  { id: "tx-3", type: "expense", category: "Comida", merchant: "Mercado Norte", amount: 31500, date: "2026-07-08", accountId: "acc-card" },
  { id: "tx-4", type: "expense", category: "Servicios", merchant: "Energia + Internet", amount: 27600, date: "2026-07-06", accountId: "acc-bank" },
  { id: "tx-5", type: "income", category: "Freelance", merchant: "Proyecto UX", amount: 82000, date: "2026-07-03", accountId: "acc-bank" },
];

const initialBudgets: Budget[] = [
  { id: "budget-food", category: "Comida", limit: 90000, color: "#14b8a6" },
  { id: "budget-services", category: "Servicios", limit: 52000, color: "#2563eb" },
  { id: "budget-transport", category: "Transporte", limit: 38000, color: "#f59e0b" },
];

const accountColors = ["#2563eb", "#14b8a6", "#ef6f53", "#7c3aed", "#0f766e"];
const budgetColors = ["#14b8a6", "#2563eb", "#f59e0b", "#ef6f53", "#7c3aed"];

const formatMoney = (value: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);

const currentMonth = new Date().toISOString().slice(0, 7);

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [budgets, setBudgets] = useState(initialBudgets);
  const [selectedType, setSelectedType] = useState<TransactionType>("expense");
  const [selectedAccountId, setSelectedAccountId] = useState(initialAccounts[0].id);
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState(currentMonth);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    const savedState = window.localStorage.getItem(storageKey);

    if (savedState) {
      try {
        const parsed = JSON.parse(savedState) as {
          accounts?: Account[];
          transactions?: Transaction[];
          budgets?: Budget[];
        };

        if (parsed.accounts?.length) {
          setAccounts(parsed.accounts);
          setSelectedAccountId(parsed.accounts[0].id);
        }

        if (parsed.transactions) {
          setTransactions(parsed.transactions);
        }

        if (parsed.budgets?.length) {
          setBudgets(parsed.budgets);
        }
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }

    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) {
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify({ accounts, transactions, budgets }));
  }, [accounts, budgets, hasLoaded, transactions]);

  const monthTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.date.startsWith(month || currentMonth)),
    [month, transactions]
  );

  const visibleTransactions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return monthTransactions;
    }

    return monthTransactions.filter((transaction) =>
      [transaction.merchant, transaction.category, transaction.date]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [monthTransactions, query]);

  const totals = useMemo(() => {
    const income = monthTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const expenses = monthTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const balance = accounts.reduce((sum, account) => sum + account.balance, 0);
    const savingsRate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;

    return { income, expenses, balance, net: income - expenses, savingsRate };
  }, [accounts, monthTransactions]);

  const categorySpending = useMemo(() => {
    return monthTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce<Record<string, number>>((summary, transaction) => {
        summary[transaction.category] = (summary[transaction.category] ?? 0) + transaction.amount;
        return summary;
      }, {});
  }, [monthTransactions]);

  const monthlyTrend = useMemo(() => {
    const labels = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(`${month || currentMonth}-02T00:00:00`);
      date.setMonth(date.getMonth() - (5 - index));
      return {
        key: date.toISOString().slice(0, 7),
        label: date.toLocaleDateString("es-AR", { month: "short" }).replace(".", ""),
      };
    });

    return labels.map((item) => {
      const rows = transactions.filter((transaction) => transaction.date.startsWith(item.key));

      return {
        ...item,
        income: rows.filter((row) => row.type === "income").reduce((sum, row) => sum + row.amount, 0),
        expense: rows.filter((row) => row.type === "expense").reduce((sum, row) => sum + row.amount, 0),
      };
    });
  }, [month, transactions]);

  const maxTrend = Math.max(...monthlyTrend.flatMap((item) => [item.income, item.expense]), 1);
  const topCategory = Object.entries(categorySpending).sort((a, b) => b[1] - a[1])[0];
  const runway = totals.expenses > 0 ? Math.max(Math.round(totals.balance / totals.expenses), 0) : 0;

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsAuthenticated(true);
  }

  function handleTransactionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get("amount"));
    const accountId = String(form.get("account"));

    if (!amount || amount <= 0) {
      return;
    }

    const transaction: Transaction = {
      id: `tx-${Date.now()}`,
      type: selectedType,
      category: String(form.get("category") || "General").trim(),
      merchant: String(form.get("merchant") || "Sin comercio").trim(),
      amount,
      date: String(form.get("date") || new Date().toISOString().slice(0, 10)),
      accountId,
    };

    setTransactions((current) => [transaction, ...current]);
    setAccounts((current) =>
      current.map((account) => {
        if (account.id !== accountId) {
          return account;
        }

        const delta = selectedType === "expense" ? -amount : amount;
        return { ...account, balance: account.balance + delta };
      })
    );
    event.currentTarget.reset();
    setSelectedAccountId(accountId);
  }

  function handleAccountSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("accountName") || "").trim();
    const balance = Number(form.get("balance"));

    if (!name) {
      return;
    }

    const account: Account = {
      id: `acc-${Date.now()}`,
      name,
      type: String(form.get("accountType") || "Cuenta"),
      balance: Number.isFinite(balance) ? balance : 0,
      color: accountColors[accounts.length % accountColors.length],
    };

    setAccounts((current) => [...current, account]);
    setSelectedAccountId(account.id);
    event.currentTarget.reset();
  }

  function handleBudgetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const category = String(form.get("budgetCategory") || "").trim();
    const limit = Number(form.get("budgetLimit"));

    if (!category || !limit || limit <= 0) {
      return;
    }

    setBudgets((current) => [
      ...current,
      {
        id: `budget-${Date.now()}`,
        category,
        limit,
        color: budgetColors[current.length % budgetColors.length],
      },
    ]);
    event.currentTarget.reset();
  }

  function deleteTransaction(transaction: Transaction) {
    setTransactions((current) => current.filter((item) => item.id !== transaction.id));
    setAccounts((current) =>
      current.map((account) => {
        if (account.id !== transaction.accountId) {
          return account;
        }

        const delta = transaction.type === "expense" ? transaction.amount : -transaction.amount;
        return { ...account, balance: account.balance + delta };
      })
    );
  }

  function exportCsv() {
    const header = "fecha,tipo,categoria,comercio,monto,cuenta";
    const rows = visibleTransactions.map((transaction) => {
      const account = accounts.find((item) => item.id === transaction.accountId);
      return [
        transaction.date,
        transaction.type,
        transaction.category,
        transaction.merchant,
        transaction.amount,
        account?.name ?? "",
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(",");
    });

    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gastia-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!isAuthenticated) {
    return (
      <main className="auth-shell">
        <section className="auth-panel">
          <div className="brand-lockup">
            <span className="brand-mark">G</span>
            <div>
              <strong>GasTia</strong>
              <span>Control financiero inteligente</span>
            </div>
          </div>
          <div className="auth-copy">
            <p className="eyebrow">Gestion de gastos e ingresos</p>
            <h1>Tu dinero, ordenado desde el primer dia.</h1>
            <p>
              Registra ingresos, controla gastos, revisa cuentas y entiende hacia donde se va tu plata sin abrir una
              planilla.
            </p>
          </div>
          <form className="login-card" onSubmit={handleLogin}>
            <div className="form-title">
              <LockKeyhole size={20} />
              <span>Acceso demo</span>
            </div>
            <label>
              Email
              <input name="email" type="email" defaultValue="ayrton@gastia.app" required />
            </label>
            <label>
              Contrasena
              <input name="password" type="password" defaultValue="gastia-demo" required />
            </label>
            <button className="primary-button" type="submit">
              Entrar al dashboard
              <ArrowUpRight size={18} />
            </button>
          </form>
        </section>
        <aside className="auth-preview" aria-label="Resumen financiero de ejemplo">
          <div className="phone-frame">
            <div className="phone-top">
              <WalletCards size={20} />
              <span>Balance total</span>
            </div>
            <strong>{formatMoney(totals.balance)}</strong>
            <div className="mini-chart">
              {monthlyTrend.map((item) => (
                <span key={item.key} style={{ height: `${Math.max((item.income / maxTrend) * 88, 12)}px` }} />
              ))}
            </div>
            <div className="preview-list">
              <span>Resultado del mes</span>
              <strong>{formatMoney(totals.net)}</strong>
              <span>Mayor gasto</span>
              <strong>{topCategory?.[0] ?? "Sin gastos"}</strong>
            </div>
          </div>
        </aside>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <span className="brand-mark">G</span>
          <div>
            <strong>GasTia</strong>
            <span>Finanzas personales</span>
          </div>
        </div>
        <nav className="side-nav" aria-label="Navegacion principal">
          <a className="active" href="#dashboard"><LayoutDashboard size={18} />Dashboard</a>
          <a href="#transactions"><ReceiptText size={18} />Movimientos</a>
          <a href="#accounts"><WalletCards size={18} />Cuentas</a>
          <a href="#budgets"><PiggyBank size={18} />Presupuestos</a>
          <a href="#insights"><Sparkles size={18} />Analisis</a>
        </nav>
        <div className="security-note">
          <ShieldCheck size={18} />
          <span>Tus datos se guardan en este navegador. Convex queda listo para persistencia real.</span>
        </div>
      </aside>

      <section className="workspace" id="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">Panel general</p>
            <h1>GasTia, tu centro financiero.</h1>
          </div>
          <div className="topbar-actions">
            <label className="month-picker">
              <CalendarDays size={18} />
              <input value={month} onChange={(event) => setMonth(event.target.value)} type="month" />
            </label>
            <label className="search-box">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar movimiento" />
            </label>
            <button className="icon-button" type="button" aria-label="Exportar CSV" onClick={exportCsv}>
              <Download size={18} />
            </button>
            <button className="icon-button" type="button" aria-label="Notificaciones">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <section className="metric-grid" aria-label="Metricas principales">
          <article className="metric-card balance">
            <span><WalletCards size={20} />Balance</span>
            <strong>{formatMoney(totals.balance)}</strong>
            <small>Entre {accounts.length} cuentas activas</small>
          </article>
          <article className="metric-card">
            <span><ArrowDownLeft size={20} />Ingresos</span>
            <strong>{formatMoney(totals.income)}</strong>
            <small>Mes seleccionado</small>
          </article>
          <article className="metric-card">
            <span><ArrowUpRight size={20} />Gastos</span>
            <strong>{formatMoney(totals.expenses)}</strong>
            <small>{totals.savingsRate}% de ahorro estimado</small>
          </article>
          <article className="metric-card">
            <span><PiggyBank size={20} />Resultado</span>
            <strong>{formatMoney(totals.net)}</strong>
            <small>{runway} meses cubiertos al ritmo actual</small>
          </article>
        </section>

        <section className="main-grid">
          <article className="panel wide">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Estadisticas</p>
                <h2>Flujo mensual</h2>
              </div>
              <CalendarDays size={20} />
            </div>
            <div className="chart-legend">
              <span><i className="legend-income" />Ingresos</span>
              <span><i className="legend-expense" />Gastos</span>
            </div>
            <div className="bar-chart" aria-label="Ingresos y gastos por mes">
              {monthlyTrend.map((item) => (
                <div className="bar-group" key={item.key}>
                  <div>
                    <span className="income-bar" style={{ height: `${Math.max((item.income / maxTrend) * 180, 8)}px` }} />
                    <span className="expense-bar" style={{ height: `${Math.max((item.expense / maxTrend) * 180, 8)}px` }} />
                  </div>
                  <small>{item.label}</small>
                </div>
              ))}
            </div>
          </article>

          <article className="panel" id="insights">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Analisis</p>
                <h2>Lectura rapida</h2>
              </div>
              <Sparkles size={20} />
            </div>
            <div className="insight-list">
              <p>Tu categoria mas fuerte es {topCategory?.[0] ?? "sin gastos"} con {formatMoney(topCategory?.[1] ?? 0)}.</p>
              <p>Este mes llevas un resultado de {formatMoney(totals.net)}.</p>
              <p>Hay {visibleTransactions.length} movimientos visibles para revisar o exportar.</p>
            </div>
          </article>

          <article className="panel" id="transactions">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Registrar</p>
                <h2>Nuevo movimiento</h2>
              </div>
              <Plus size={20} />
            </div>
            <form className="transaction-form" onSubmit={handleTransactionSubmit}>
              <div className="segmented">
                <button className={selectedType === "expense" ? "selected" : ""} type="button" onClick={() => setSelectedType("expense")}>
                  Gasto
                </button>
                <button className={selectedType === "income" ? "selected" : ""} type="button" onClick={() => setSelectedType("income")}>
                  Ingreso
                </button>
              </div>
              <label>
                Comercio o concepto
                <input name="merchant" placeholder="Ej. Supermercado" required />
              </label>
              <label>
                Categoria
                <input name="category" placeholder="Ej. Comida" required />
              </label>
              <label>
                Monto
                <input name="amount" type="number" min="1" placeholder="0" required />
              </label>
              <label>
                Cuenta
                <select name="account" value={selectedAccountId} onChange={(event) => setSelectedAccountId(event.target.value)}>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>{account.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Fecha
                <input name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
              </label>
              <button className="primary-button" type="submit">
                Guardar movimiento
                <BadgeDollarSign size={18} />
              </button>
            </form>
          </article>

          <article className="panel" id="accounts">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Cuentas</p>
                <h2>Saldos</h2>
              </div>
              <Banknote size={20} />
            </div>
            <div className="account-list">
              {accounts.map((account) => (
                <div className="account-row" key={account.id}>
                  <span style={{ background: account.color }}>
                    {account.name.toLowerCase().includes("tarjeta") ? <CreditCard size={18} /> : <Banknote size={18} />}
                  </span>
                  <div>
                    <strong>{account.name}</strong>
                    <small>{account.type}</small>
                  </div>
                  <b>{formatMoney(account.balance)}</b>
                </div>
              ))}
            </div>
            <form className="compact-form" onSubmit={handleAccountSubmit}>
              <input name="accountName" placeholder="Nueva cuenta" />
              <input name="accountType" placeholder="Tipo" />
              <input name="balance" type="number" placeholder="Saldo inicial" />
              <button className="primary-button" type="submit"><Plus size={18} />Crear cuenta</button>
            </form>
          </article>

          <article className="panel" id="budgets">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Presupuestos</p>
                <h2>Limites del mes</h2>
              </div>
              <PiggyBank size={20} />
            </div>
            <div className="budget-list">
              {budgets.map((budget) => {
                const spent = categorySpending[budget.category] ?? 0;
                const progress = Math.min(Math.round((spent / budget.limit) * 100), 100);

                return (
                  <div className="budget-row" key={budget.id}>
                    <div>
                      <strong>{budget.category}</strong>
                      <small>{formatMoney(spent)} de {formatMoney(budget.limit)}</small>
                    </div>
                    <span>{progress}%</span>
                    <div className="progress-track">
                      <i style={{ width: `${progress}%`, background: budget.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <form className="compact-form" onSubmit={handleBudgetSubmit}>
              <input name="budgetCategory" placeholder="Categoria" />
              <input name="budgetLimit" type="number" placeholder="Limite" />
              <button className="primary-button" type="submit"><Plus size={18} />Crear limite</button>
            </form>
          </article>

          <article className="panel wide">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Ultimos movimientos</p>
                <h2>Actividad</h2>
              </div>
              <ChartNoAxesCombined size={20} />
            </div>
            <div className="transaction-list">
              {visibleTransactions.length === 0 && (
                <div className="empty-state">No hay movimientos para este filtro.</div>
              )}
              {visibleTransactions.slice(0, 12).map((transaction) => (
                <div className="transaction-row" key={transaction.id}>
                  <span className={transaction.type}>
                    {transaction.type === "income" ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                  </span>
                  <div>
                    <strong>{transaction.merchant}</strong>
                    <small>{transaction.category} - {transaction.date}</small>
                  </div>
                  <b className={transaction.type}>
                    {transaction.type === "income" ? "+" : "-"}{formatMoney(transaction.amount)}
                  </b>
                  <button className="row-action" type="button" aria-label="Eliminar movimiento" onClick={() => deleteTransaction(transaction)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
