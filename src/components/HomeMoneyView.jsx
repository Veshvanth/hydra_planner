import React, { useState, useMemo } from 'react';
import {
  UtensilsCrossed,
  RefreshCw,
  ShoppingBasket,
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Trash2,
  CheckCheck,
} from 'lucide-react';
import { formatMoney, formatRegionalDate } from '../utils/localeConfig.js';

const EXPENSE_CATEGORIES = ['Groceries', 'Food & Drink', 'Transport', 'Bills', 'Health', 'General'];

export default function HomeMoneyView({
  regionConfig,
  data,
  onUpdateMenuDay,
  onSyncMenuToGroceries,
  onAddGroceryItem,
  onToggleGroceryItem,
  onClearCheckedGroceries,
  onDeleteGroceryItem,
  onAddTransaction,
  onDeleteTransaction,
  onUpdateBudget,
  onAddSavingsGoal,
  onContributeSavingsGoal,
  onDeleteSavingsGoal,
}) {
  const [activeTab, setActiveTab] = useState('money'); // 'money' | 'home'

  // Grocery form
  const [groName, setGroName] = useState('');
  const [groQty, setGroQty] = useState('1');

  // Transaction form
  const [txType, setTxType] = useState('expense');
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Groceries');

  // Savings goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDate, setGoalDate] = useState('');
  const [contribInput, setContribInput] = useState({});

  const orderedMenu = useMemo(() => {
    const menu = data.weeklyMenu || [];
    if (regionConfig.weekStart === 'sunday') {
      const sunday = menu.find((d) => d.day === 'Sunday');
      const rest = menu.filter((d) => d.day !== 'Sunday');
      return sunday ? [sunday, ...rest] : menu;
    }
    return menu;
  }, [data.weeklyMenu, regionConfig.weekStart]);

  const transactions = data.transactions || [];
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const netBalance = totalIncome - totalExpenses;

  const spentByCategory = useMemo(() => {
    const map = {};
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      const cat = tx.category || 'General';
      map[cat] = (map[cat] || 0) + Number(tx.amount || 0);
    }
    return map;
  }, [transactions]);

  const handleTransactionSubmit = (e) => {
    e.preventDefault();
    const num = Number.parseFloat(txAmount);
    if (!txTitle.trim() || !Number.isFinite(num) || num <= 0) return;
    onAddTransaction({
      type: txType,
      title: txTitle.trim(),
      amount: num,
      category: txType === 'income' ? 'Income' : txCategory,
      currency: regionConfig.activeCurrency,
    });
    setTxTitle('');
    setTxAmount('');
  };

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    const target = Number.parseFloat(goalTarget);
    if (!goalTitle.trim() || !Number.isFinite(target) || target <= 0) return;
    onAddSavingsGoal({
      title: goalTitle.trim(),
      targetAmount: target,
      savedAmount: 0,
      targetDate: goalDate,
    });
    setGoalTitle('');
    setGoalTarget('');
    setGoalDate('');
  };

  return (
    <div className="space-y-6">
      <header className="planner-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif-soft text-2xl sm:text-3xl font-medium">
            Home & Money
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            7-day weekly menu, grocery sync, expenses, category budgets & savings in {regionConfig.activeCurrency} ({regionConfig.currencySymbol}).
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl border self-start" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => setActiveTab('money')}
            className="planner-btn px-3.5 text-sm"
            style={{
              backgroundColor: activeTab === 'money' ? 'var(--bg-card)' : 'transparent',
              color: activeTab === 'money' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            Money & Budgets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="planner-btn px-3.5 text-sm"
            style={{
              backgroundColor: activeTab === 'home' ? 'var(--bg-card)' : 'transparent',
              color: activeTab === 'home' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            Menu & Groceries
          </button>
        </div>
      </header>

      {activeTab === 'money' ? (
        <div className="space-y-6">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="planner-card p-4">
              <div className="flex items-center justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                <span>Income</span>
                <TrendingUp className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              </div>
              <div className="font-serif-soft text-2xl font-semibold">
                {formatMoney(totalIncome, regionConfig)}
              </div>
            </div>
            <div className="planner-card p-4">
              <div className="flex items-center justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                <span>Expenses</span>
                <TrendingDown className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              </div>
              <div className="font-serif-soft text-2xl font-semibold">
                {formatMoney(totalExpenses, regionConfig)}
              </div>
            </div>
            <div className="planner-card p-4">
              <div className="flex items-center justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                <span>Net Balance</span>
                <Wallet className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              </div>
              <div className="font-serif-soft text-2xl font-semibold">
                {formatMoney(netBalance, regionConfig)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Transactions Ledger */}
            <section className="lg:col-span-7 planner-card p-5" aria-labelledby="ledger-heading">
              <h2 id="ledger-heading" className="font-serif-soft text-xl font-medium mb-4">
                Expenses & Income
              </h2>

              <form onSubmit={handleTransactionSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2 mb-4">
                <label htmlFor="tx-type" className="visually-hidden">Transaction type</label>
                <select
                  id="tx-type"
                  value={txType}
                  onChange={(e) => setTxType(e.target.value)}
                  className="planner-input px-2.5 py-1.5 text-sm sm:col-span-3"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
                <label htmlFor="tx-title" className="visually-hidden">Description</label>
                <input
                  id="tx-title"
                  type="text"
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  placeholder="Description..."
                  className="planner-input px-3 py-1.5 text-sm sm:col-span-4"
                />
                <label htmlFor="tx-amount" className="visually-hidden">Amount</label>
                <input
                  id="tx-amount"
                  type="number"
                  step="any"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder={`Amount (${regionConfig.currencySymbol})`}
                  className="planner-input px-3 py-1.5 text-sm sm:col-span-3"
                />
                {txType === 'expense' ? (
                  <>
                    <label htmlFor="tx-cat" className="visually-hidden">Category</label>
                    <select
                      id="tx-cat"
                      value={txCategory}
                      onChange={(e) => setTxCategory(e.target.value)}
                      className="planner-input px-2 py-1.5 text-sm sm:col-span-8"
                    >
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </>
                ) : (
                  <div className="sm:col-span-8" />
                )}
                <button
                  type="submit"
                  className="planner-btn px-3 text-sm text-white sm:col-span-4 flex items-center justify-center gap-1"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Record</span>
                </button>
              </form>

              <div className="space-y-2">
                {transactions.map((tx) => (
                  <div key={tx.id} className="planner-subtle px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{tx.title}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {tx.category} · {formatRegionalDate(tx.date, regionConfig)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className="text-sm font-semibold tabular-nums"
                        style={{ color: tx.type === 'income' ? 'var(--accent)' : 'var(--text-primary)' }}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatMoney(tx.amount, regionConfig)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        aria-label={`Delete transaction ${tx.title}`}
                        className="p-1 opacity-60 hover:opacity-100"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Category Budgets + Savings Goals */}
            <div className="lg:col-span-5 space-y-6">
              <section className="planner-card p-5" aria-labelledby="budgets-heading">
                <h2 id="budgets-heading" className="font-serif-soft text-xl font-medium mb-3">
                  Category Budgets
                </h2>
                <div className="space-y-3.5">
                  {Object.entries(data.budgets || {}).map(([cat, limit]) => {
                    const spent = spentByCategory[cat] || 0;
                    const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
                    const over = limit > 0 && spent > limit;
                    return (
                      <div key={cat}>
                        <div className="flex items-center justify-between gap-2 text-xs mb-1">
                          <span className="font-medium text-sm">{cat}</span>
                          <div className="flex items-center gap-1.5">
                            <span style={{ color: over ? '#B85450' : 'var(--text-muted)' }}>
                              {formatMoney(spent, regionConfig)} /
                            </span>
                            <label htmlFor={`budget-${cat}`} className="visually-hidden">
                              {cat} budget limit
                            </label>
                            <input
                              id={`budget-${cat}`}
                              type="number"
                              value={limit}
                              onChange={(e) => onUpdateBudget(cat, e.target.value)}
                              className="planner-input px-2 py-0.5 text-xs w-24 text-right"
                            />
                          </div>
                        </div>
                        <progress max={Math.max(1, limit)} value={Math.min(spent, limit)} className="w-full h-2" />
                        <div className="text-right text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {pct}% used
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="planner-card p-5" aria-labelledby="savings-heading">
                <h2 id="savings-heading" className="font-serif-soft text-xl font-medium flex items-center gap-2 mb-3">
                  <PiggyBank className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                  <span>Savings Goals</span>
                </h2>

                <div className="space-y-3 mb-4">
                  {(data.savingsGoals || []).map((goal) => {
                    const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) : 0;
                    return (
                      <div key={goal.id} className="planner-subtle p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-medium">{goal.title}</div>
                            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                              {formatMoney(goal.savedAmount, regionConfig)} of {formatMoney(goal.targetAmount, regionConfig)} ({pct}%)
                              {goal.targetDate ? ` · Target ${formatRegionalDate(goal.targetDate, regionConfig)}` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteSavingsGoal(goal.id)}
                            aria-label={`Delete savings goal ${goal.title}`}
                            className="p-1 opacity-60 hover:opacity-100"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <progress max={Math.max(1, goal.targetAmount)} value={Math.min(goal.savedAmount, goal.targetAmount)} className="w-full h-2" />
                        <div className="flex gap-2 pt-1">
                          <label htmlFor={`contrib-${goal.id}`} className="visually-hidden">Add contribution</label>
                          <input
                            id={`contrib-${goal.id}`}
                            type="number"
                            step="any"
                            value={contribInput[goal.id] || ''}
                            onChange={(e) => setContribInput((p) => ({ ...p, [goal.id]: e.target.value }))}
                            placeholder={`Add (${regionConfig.currencySymbol})`}
                            className="planner-input px-2.5 py-1 text-xs flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const val = Number.parseFloat(contribInput[goal.id]);
                              if (Number.isFinite(val) && val > 0) {
                                onContributeSavingsGoal(goal.id, val);
                                setContribInput((p) => ({ ...p, [goal.id]: '' }));
                              }
                            }}
                            className="planner-btn px-3 text-xs text-white"
                            style={{ backgroundColor: 'var(--accent)' }}
                          >
                            Contribute
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleGoalSubmit} className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                  <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Add savings goal</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={goalTitle}
                      onChange={(e) => setGoalTitle(e.target.value)}
                      placeholder="Goal name..."
                      aria-label="Savings goal name"
                      className="planner-input px-2.5 py-1 text-sm col-span-2"
                    />
                    <input
                      type="number"
                      step="any"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                      placeholder={`Target (${regionConfig.currencySymbol})`}
                      aria-label="Savings target amount"
                      className="planner-input px-2.5 py-1 text-sm"
                    />
                    <input
                      type="date"
                      value={goalDate}
                      onChange={(e) => setGoalDate(e.target.value)}
                      aria-label="Target date"
                      className="planner-input px-2.5 py-1 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="planner-btn w-full text-sm border"
                    style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                  >
                    Create Goal
                  </button>
                </form>
              </section>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 7-day Weekly Menu */}
          <section className="lg:col-span-7 planner-card p-5" aria-labelledby="menu-heading">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 id="menu-heading" className="font-serif-soft text-xl font-medium flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                  <span>7-Day Weekly Menu</span>
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Week starts on {regionConfig.weekStart === 'sunday' ? 'Sunday' : 'Monday'} · List ingredients to sync with one click.
                </p>
              </div>
              <button
                type="button"
                onClick={onSyncMenuToGroceries}
                className="planner-btn px-3.5 text-xs sm:text-sm text-white flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sync Ingredients to Groceries</span>
              </button>
            </div>

            <div className="space-y-3">
              {orderedMenu.map((dayRow) => {
                const ingredientsStr = Array.isArray(dayRow.ingredients)
                  ? dayRow.ingredients.join(', ')
                  : dayRow.ingredients || '';
                return (
                  <div key={dayRow.day} className="planner-subtle p-3.5 space-y-2">
                    <div className="font-serif-soft font-medium text-sm" style={{ color: 'var(--accent)' }}>
                      {dayRow.day}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label htmlFor={`bf-${dayRow.day}`} className="block text-[11px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
                          Breakfast
                        </label>
                        <input
                          id={`bf-${dayRow.day}`}
                          type="text"
                          value={dayRow.breakfast}
                          onChange={(e) => onUpdateMenuDay(dayRow.day, 'breakfast', e.target.value)}
                          className="planner-input w-full px-2.5 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor={`ln-${dayRow.day}`} className="block text-[11px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
                          Lunch
                        </label>
                        <input
                          id={`ln-${dayRow.day}`}
                          type="text"
                          value={dayRow.lunch}
                          onChange={(e) => onUpdateMenuDay(dayRow.day, 'lunch', e.target.value)}
                          className="planner-input w-full px-2.5 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor={`dn-${dayRow.day}`} className="block text-[11px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
                          Dinner
                        </label>
                        <input
                          id={`dn-${dayRow.day}`}
                          type="text"
                          value={dayRow.dinner}
                          onChange={(e) => onUpdateMenuDay(dayRow.day, 'dinner', e.target.value)}
                          className="planner-input w-full px-2.5 py-1 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor={`ing-${dayRow.day}`} className="block text-[11px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
                        Key ingredients (comma-separated)
                      </label>
                      <input
                        id={`ing-${dayRow.day}`}
                        type="text"
                        value={ingredientsStr}
                        onChange={(e) =>
                          onUpdateMenuDay(
                            dayRow.day,
                            'ingredients',
                            e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                          )
                        }
                        placeholder="e.g. Spinach, Garlic, Rice"
                        className="planner-input w-full px-2.5 py-1 text-xs"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Grocery List */}
          <section className="lg:col-span-5 planner-card p-5" aria-labelledby="groceries-heading">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 id="groceries-heading" className="font-serif-soft text-xl font-medium flex items-center gap-2">
                <ShoppingBasket className="w-4 h-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>Grocery List</span>
              </h2>
              <button
                type="button"
                onClick={onClearCheckedGroceries}
                className="text-xs px-2.5 py-1 rounded-lg border flex items-center gap-1"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear checked</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!groName.trim()) return;
                onAddGroceryItem({ name: groName.trim(), quantity: groQty.trim() || '1' });
                setGroName('');
                setGroQty('1');
              }}
              className="flex gap-2 mb-4"
            >
              <label htmlFor="gro-name" className="visually-hidden">Grocery item</label>
              <input
                id="gro-name"
                type="text"
                value={groName}
                onChange={(e) => setGroName(e.target.value)}
                placeholder="Add item..."
                className="planner-input px-3 py-1.5 text-sm flex-1"
              />
              <label htmlFor="gro-qty" className="visually-hidden">Quantity</label>
              <input
                id="gro-qty"
                type="text"
                value={groQty}
                onChange={(e) => setGroQty(e.target.value)}
                placeholder="Qty"
                className="planner-input px-2.5 py-1.5 text-sm w-20"
              />
              <button
                type="submit"
                className="planner-btn px-3 text-sm text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Add
              </button>
            </form>

            <div className="space-y-2">
              {(data.groceries || []).map((item) => (
                <div key={item.id} className="planner-subtle px-3 py-2 flex items-center justify-between gap-2">
                  <label htmlFor={`gro-${item.id}`} className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                    <input
                      id={`gro-${item.id}`}
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => onToggleGroceryItem(item.id)}
                    />
                    <span className={`text-sm truncate ${item.checked ? 'line-through opacity-60' : ''}`}>
                      {item.name}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-muted)' }}>
                      {item.quantity}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onDeleteGroceryItem(item.id)}
                    aria-label={`Delete grocery item ${item.name}`}
                    className="p-1 opacity-60 hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
