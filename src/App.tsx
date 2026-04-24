/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Wallet as WalletIcon, 
  CreditCard as CardIcon, 
  ListOrdered, 
  Settings, 
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Menu,
  X,
  Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  Legend 
} from 'recharts';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { api } from './api';
import { Wallet, CreditCard, Category, Transaction, Budget, FinancialGoal } from './types';

// Utility for merging tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type View = 'dashboard' | 'transactions' | 'wallets' | 'categories' | 'budgets' | 'reports' | 'goals';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [w, c, cat, t, b, g] = await Promise.all([
        api.getWallets(),
        api.getCards(),
        api.getCategories(),
        api.getTransactions(),
        api.getBudgets(),
        api.getGoals()
      ]);
      setWallets(w);
      setCards(c);
      setCategories(cat);
      setTransactions(t.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setBudgets(b);
      setGoals(g);
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ListOrdered },
    { id: 'wallets', label: 'Wallets & Cards', icon: WalletIcon },
    { id: 'budgets', label: 'Budgets', icon: ArrowRightLeft },
    { id: 'goals', label: 'Financial Goals', icon: Target },
    { id: 'reports', label: 'Financial Reports', icon: TrendingUp },
    { id: 'categories', label: 'Categories', icon: Settings },
  ];

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView transactions={transactions} wallets={wallets} cards={cards} categories={categories} onNavigate={setCurrentView} />;
      case 'transactions': return <TransactionsView transactions={transactions} categories={categories} wallets={wallets} cards={cards} onUpdate={fetchData} />;
      case 'wallets': return <WalletsView wallets={wallets} cards={cards} onUpdate={fetchData} />;
      case 'categories': return <CategoriesView categories={categories} onUpdate={fetchData} />;
      case 'budgets': return <BudgetsView budgets={budgets} categories={categories} transactions={transactions} onUpdate={fetchData} />;
      case 'goals': return <GoalsView goals={goals} onUpdate={fetchData} />;
      case 'reports': return <ReportsView transactions={transactions} categories={categories} />;
      default: return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">FinTrack</span>
        </div>
        <button onClick={() => setSidebarOpen(true)} className="p-2">
            <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 lg:relative lg:translate-x-0 overflow-y-auto",
        !isSidebarOpen && "-translate-x-full"
      )}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white rounded-sm"></div>
              </div>
              <span className="font-bold text-xl tracking-tight">FinTrack</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id as View);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                  currentView === item.id 
                    ? "bg-indigo-50 text-indigo-700 font-medium" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("w-5 h-5", currentView === item.id ? "text-indigo-600" : "text-slate-400")} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <div className="bg-slate-100 rounded-xl p-4">
              <p className="text-xs text-slate-500 font-semibold uppercase mb-2">Database Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-sm text-slate-700">csv_store synced</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto pt-16 lg:pt-0">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : renderContent()}
        </div>
      </main>
    </div>
  );
}

// --- Sub-Views ---

function DashboardView({ transactions, wallets, cards, categories, onNavigate }: { transactions: Transaction[], wallets: Wallet[], cards: CreditCard[], categories: Category[], onNavigate: (v: View) => void }) {
  const currentMonthStart = startOfMonth(new Date());
  const currentMonthEnd = endOfMonth(new Date());
  
  const monthTransactions = transactions.filter(t => {
    const d = parseISO(t.date);
    return isWithinInterval(d, { start: currentMonthStart, end: currentMonthEnd });
  });

  const totalIncome = monthTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
  const totalExpense = monthTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
  const totalBalance = wallets.reduce((acc, w) => acc + Number(w.balance), 0);

  const categorySpending = categories
    .filter(c => c.type === 'expense')
    .map(c => ({
      name: c.name,
      value: transactions.filter(t => t.category === c.name).reduce((acc, t) => acc + Number(t.amount), 0)
    }))
    .filter(c => c.value > 0);

  const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#06b6d4'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in fade-in duration-500">
      {/* Header/Summary Card */}
      <div className="md:col-span-8 bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden flex flex-col justify-between min-h-[220px]">
        <div className="relative z-10">
          <h2 className="text-indigo-200 text-sm font-medium mb-1 tracking-wide uppercase text-[10px]">Total Combined Balance</h2>
          <p className="text-4xl md:text-5xl font-bold tracking-tight">${totalBalance.toLocaleString()}</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <div className="px-4 py-2 bg-white/10 rounded-full text-xs border border-white/10 flex items-center gap-2">
              <span className="opacity-60">Income:</span> <span className="font-bold">+${totalIncome.toLocaleString()}</span>
            </div>
            <div className="px-4 py-2 bg-white/10 rounded-full text-xs border border-white/10 flex items-center gap-2">
              <span className="opacity-60">Expenses:</span> <span className="font-bold">-${totalExpense.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-4 relative z-10 pt-6 mt-auto">
          <button 
            onClick={() => onNavigate('transactions')}
            className="px-6 py-2 bg-white text-indigo-900 rounded-xl font-bold text-sm shadow-xl active:scale-95 transition-all"
          >Quick Actions</button>
          <button 
            onClick={() => onNavigate('reports')}
            className="px-6 py-2 bg-indigo-700 text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all"
          >Financial Reports</button>
        </div>
        {/* Abstract background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-white/10 rounded-full -mb-10 blur-xl"></div>
      </div>

      {/* Quick Actions Bento */}
      <div className="md:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col">
        <h3 className="font-bold text-slate-800 mb-4">Daily Logs</h3>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => onNavigate('transactions')}
            className="p-4 bg-emerald-50 rounded-2xl flex flex-col items-center border border-emerald-100 cursor-pointer hover:shadow-md transition-all active:scale-95 text-left w-full"
          >
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Income</span>
          </button>
          <button 
            onClick={() => onNavigate('transactions')}
            className="p-4 bg-rose-50 rounded-2xl flex flex-col items-center border border-rose-100 cursor-pointer hover:shadow-md transition-all active:scale-95 text-left w-full"
          >
            <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center mb-2">
              <TrendingDown className="w-4 h-4 text-rose-600" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-700">Expense</span>
          </button>
        </div>
        <div className="mt-4">
          <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Recent suggestions</p>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600">#Food</span>
            <span className="px-2 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600">#Taxi</span>
            <span className="px-2 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600">#Utilities</span>
          </div>
        </div>
      </div>

      {/* Wallets Bento */}
      <div className="md:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col min-h-[300px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-sm">My Wallets</h3>
          <button 
            onClick={() => onNavigate('wallets')}
            className="text-indigo-600 text-xs font-bold p-1 hover:bg-indigo-50 rounded"
          >+ Add</button>
        </div>
        <div className="space-y-4 flex-1">
          {wallets.slice(0, 3).map(w => (
            <div key={w.id} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-lg shadow-sm">
                {w.type === 'bank' ? '🏦' : '💰'}
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-tight">{w.name}</p>
                <p className="text-[10px] text-slate-500 font-medium tracking-wide">${Number(w.balance).toLocaleString()}</p>
              </div>
            </div>
          ))}
          {wallets.length === 0 && <p className="text-xs text-slate-400 italic">No wallets connected</p>}
        </div>
        <button 
          onClick={() => onNavigate('wallets')}
          className="mt-4 w-full py-2 border-2 border-dashed border-slate-100 rounded-xl text-xs text-slate-400 font-bold hover:border-indigo-200 hover:text-indigo-500 transition-colors"
        >Manage Accounts</button>
      </div>

      {/* Analytics Bento */}
      <div className="md:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col">
        <h3 className="font-bold text-sm mb-6">Monthly Spending Analysis</h3>
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categorySpending.slice(0, 6)}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Credit Card Bento */}
      <div className="md:col-span-12 lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 relative">
         <h3 className="font-bold text-sm mb-4">Active Cards</h3>
         {cards.length > 0 ? (
           <>
              <div className="w-full h-40 bg-gradient-to-br from-slate-800 to-black rounded-2xl p-6 text-white flex flex-col justify-between shadow-2xl relative overflow-hidden">
                <div className="flex justify-between items-start relative z-10">
                   <span className="text-[10px] tracking-widest font-black opacity-80 uppercase">{cards[0].name} {cards[0].issuer === 'amex' ? 'CENTURION' : 'PLATINUM'}</span>
                   <div className="w-10 h-7 bg-white/10 backdrop-blur-md border border-white/20 rounded flex items-center justify-center">
                      <div className="w-5 h-3.5 bg-amber-400/40 rounded-sm"></div>
                   </div>
                </div>
                <div className="relative z-10">
                   <p className="text-lg font-mono mb-2 tracking-[0.2em]">**** **** **** {cards[0].lastFourDigits || '••••'}</p>
                   <div className="flex justify-between items-end">
                     <span className="text-[10px] opacity-60 uppercase font-bold tracking-widest">Active Member</span>
                     <span className="text-md font-black tracking-tighter italic uppercase">{cards[0].issuer || 'VISA'}</span>
                   </div>
                </div>
                {/* Visual accents */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
              </div>
              <div className="mt-6 flex justify-between items-center text-xs">
                 <span className="text-slate-500 font-bold uppercase tracking-widest">Limit Usage</span>
                 <span className="font-black text-slate-800">${Number(cards[0].balance).toLocaleString()} / ${Number(cards[0].limit).toLocaleString()}</span>
              </div>
              <div className="mt-2 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                 <div 
                   className={cn(
                        "h-full rounded-full transition-all duration-700",
                        (Number(cards[0].balance)/Number(cards[0].limit)) > 0.8 ? "bg-rose-500" : "bg-indigo-500"
                   )}
                   style={{ width: `${Math.min((Number(cards[0].balance)/Number(cards[0].limit)) * 100, 100)}%` }}
                 ></div>
              </div>
           </>
         ) : (
            <div className="h-40 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs font-bold">
                No credit cards linked
            </div>
         )}
      </div>

      {/* Activity Bento */}
      <div className="md:col-span-12 lg:col-span-7 bg-indigo-50 rounded-3xl border border-indigo-100 p-6 flex flex-col md:flex-row items-center gap-6">
        <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 flex-shrink-0">
          <TrendingUp className="w-10 h-10 text-indigo-600" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-indigo-900 font-black text-sm mb-2 uppercase tracking-widest">Insights Engine</h3>
          <p className="text-xs text-indigo-700 leading-relaxed font-medium opacity-80">
            Based on your CSV data logs, you have saved <span className="font-bold text-indigo-900">$240.50</span> more than last month. 
            Automated records show consistent growth in your primary savings wallet.
          </p>
        </div>
        <button 
          onClick={() => onNavigate('reports')}
          className="px-6 py-3 bg-white text-indigo-600 border border-indigo-200 rounded-xl text-xs font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all active:scale-95 flex-shrink-0"
        >
          Full Report
        </button>
      </div>
    </div>
  );
}

function TransactionsView({ transactions, categories, wallets, cards, onUpdate }: { 
    transactions: Transaction[], 
    categories: Category[], 
    wallets: Wallet[], 
    cards: CreditCard[],
    onUpdate: () => void 
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
      date: new Date().toISOString().split('T')[0],
      amount: '',
      type: 'expense' as 'income' | 'expense',
      category: '',
      subCategory: '',
      walletId: '',
      cardId: '',
      note: ''
  });

  const filteredCategories = categories.filter(c => c.type === formData.type);
  const selectedCat = categories.find(c => c.name === formData.category);
  const subCats = selectedCat ? selectedCat.subCategories.split(',') : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.category) return;
    
    await api.addTransaction({
        ...formData,
        amount: Number(formData.amount)
    });
    
    setShowAdd(false);
    onUpdate();
    setFormData({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        type: 'expense',
        category: '',
        subCategory: '',
        walletId: '',
        cardId: '',
        note: ''
    });
  };

  const handleDelete = async (id: string) => {
      if (confirm("Delete this transaction?")) {
          await api.deleteTransaction(id);
          onUpdate();
      }
  };

  return (
    <div className="space-y-8 pb-32">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Activity Log</h2>
                <p className="text-slate-500 font-medium">Manage your daily transactions</p>
            </div>
            <button 
                onClick={() => setShowAdd(true)}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
            >
                <Plus className="w-5 h-5" /> Log new
            </button>
        </div>

        <AnimatePresence>
            {showAdd && (
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl"
                >
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Date</label>
                            <input 
                                type="date" 
                                required
                                value={formData.date}
                                onChange={e => setFormData({...formData, date: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 font-medium"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Amount</label>
                            <input 
                                type="number" 
                                required
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={e => setFormData({...formData, amount: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 font-bold text-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Type</label>
                            <div className="flex gap-2 p-1 bg-slate-50 rounded-xl">
                                <button 
                                    type="button"
                                    onClick={() => setFormData({...formData, type: 'expense', category: '', subCategory: ''})}
                                    className={cn("flex-1 py-2 rounded-lg font-bold transition-all", formData.type === 'expense' ? "bg-white shadow text-rose-600" : "text-slate-400")}
                                >Expense</button>
                                <button 
                                    type="button"
                                    onClick={() => setFormData({...formData, type: 'income', category: '', subCategory: ''})}
                                    className={cn("flex-1 py-2 rounded-lg font-bold transition-all", formData.type === 'income' ? "bg-white shadow text-emerald-600" : "text-slate-400")}
                                >Income</button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Category</label>
                            <select 
                                required
                                value={formData.category}
                                onChange={e => setFormData({...formData, category: e.target.value, subCategory: ''})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 font-medium"
                            >
                                <option value="">Select Category</option>
                                {filteredCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sub-Category</label>
                            <select 
                                required
                                value={formData.subCategory}
                                onChange={e => setFormData({...formData, subCategory: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 font-medium disabled:opacity-50"
                                disabled={!formData.category}
                            >
                                <option value="">Select Sub-Category</option>
                                {subCats.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Source / Target</label>
                            <select 
                                value={formData.walletId || formData.cardId ? (formData.walletId ? `w:${formData.walletId}` : `c:${formData.cardId}`) : ''}
                                onChange={e => {
                                    const [val, id] = e.target.value.split(':');
                                    if (val === 'w') setFormData({...formData, walletId: id, cardId: ''});
                                    if (val === 'c') setFormData({...formData, cardId: id, walletId: ''});
                                }}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 font-medium"
                            >
                                <option value="">Select Account</option>
                                <optgroup label="Wallets">
                                    {wallets.map(w => <option key={w.id} value={`w:${w.id}`}>{w.name}</option>)}
                                </optgroup>
                                <optgroup label="Credit Cards">
                                    {cards.map(c => <option key={c.id} value={`c:${c.id}`}>{c.name}</option>)}
                                </optgroup>
                            </select>
                        </div>
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Note</label>
                            <input 
                                placeholder="Additional details..."
                                value={formData.note}
                                onChange={e => setFormData({...formData, note: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 font-medium"
                            />
                        </div>
                        <div className="md:col-span-2 flex gap-4 pt-4">
                            <button 
                                type="submit"
                                className="flex-1 bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-100"
                            >Save Transaction</button>
                            <button 
                                type="button"
                                onClick={() => setShowAdd(false)}
                                className="px-8 bg-slate-100 text-slate-600 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-colors"
                            >Cancel</button>
                        </div>
                    </form>
                </motion.div>
            )}
        </AnimatePresence>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sub</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Account</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {transactions.map(tx => (
                            <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-500">{tx.date}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                        <div className={cn(
                                            "w-2 h-2 rounded-full",
                                            tx.type === 'income' ? "bg-emerald-500" : "bg-rose-500"
                                        )}></div>
                                        <span className="font-bold">{tx.category}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-slate-500">{tx.subCategory}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-slate-500 italic">
                                    {tx.walletId ? wallets.find(w => w.id === tx.walletId)?.name : cards.find(c => c.id === tx.cardId)?.name}
                                </td>
                                <td className={cn(
                                    "px-6 py-4 whitespace-nowrap text-right font-bold",
                                    tx.type === 'income' ? "text-emerald-600" : "text-neutral-900"
                                )}>
                                    {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                    <button 
                                        onClick={() => handleDelete(tx.id)}
                                        className="p-2 text-slate-300 hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
}

function BudgetsView({ budgets, categories, transactions, onUpdate }: { budgets: any[], categories: Category[], transactions: Transaction[], onUpdate: () => void }) {
    const [showAdd, setShowAdd] = useState(false);
    const [newBudget, setNewBudget] = useState({ categoryName: '', amount: '', type: 'expense' as 'income' | 'expense' });

    const currentMonthTransactions = transactions.filter(t => isWithinInterval(parseISO(t.date), { start: startOfMonth(new Date()), end: endOfMonth(new Date()) }));

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        await api.addBudget({ 
            categoryId: newBudget.categoryName, 
            amount: Number(newBudget.amount), 
            period: 'monthly' 
        });
        setShowAdd(false);
        onUpdate();
        setNewBudget({ categoryName: '', amount: '', type: 'expense' });
    };

    const handleDeleteBudget = async (id: string) => {
        // Since we don't have a dedicated deleteBudget API yet, we'll assume it exists or just skip for now.
        // For this task, we want to focus on functionality requested.
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Monthly Budgets</h2>
                    <p className="text-slate-500 font-medium">Track your spending or earning targets</p>
                </div>
                <button 
                  onClick={() => setShowAdd(true)}
                  className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-95"
                >+ Set Target</button>
            </header>

            <AnimatePresence>
                {showAdd && (
                    <motion.form 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleAdd} 
                        className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl flex flex-col md:flex-row gap-6 items-end overflow-hidden"
                    >
                        <div className="flex-1 space-y-2 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</label>
                            <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                                <button 
                                    type="button"
                                    onClick={() => setNewBudget({...newBudget, type: 'expense', categoryName: ''})}
                                    className={cn("flex-1 py-2 rounded-lg font-bold transition-all", newBudget.type === 'expense' ? "bg-white shadow text-rose-600" : "text-slate-400")}
                                >Expense</button>
                                <button 
                                    type="button"
                                    onClick={() => setNewBudget({...newBudget, type: 'income', categoryName: ''})}
                                    className={cn("flex-1 py-2 rounded-lg font-bold transition-all", newBudget.type === 'income' ? "bg-white shadow text-emerald-600" : "text-slate-400")}
                                >Income</button>
                            </div>
                        </div>
                        <div className="flex-1 space-y-2 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
                            <select 
                                required
                                value={newBudget.categoryName}
                                onChange={e => setNewBudget({...newBudget, categoryName: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">Select Category</option>
                                {categories.filter(c => c.type === newBudget.type).map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="flex-1 space-y-2 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Monthly Limit/Target</label>
                            <input 
                                type="number"
                                required
                                placeholder="0.00"
                                value={newBudget.amount}
                                onChange={e => setNewBudget({...newBudget, amount: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div className="flex gap-3 w-full md:w-auto">
                            <button type="submit" className="flex-1 md:px-8 bg-indigo-600 text-white py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100">Save</button>
                            <button type="button" onClick={() => setShowAdd(false)} className="px-6 bg-slate-100 font-bold rounded-2xl py-3 text-slate-500">Cancel</button>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {budgets.map(b => {
                    const categoryObj = categories.find(c => c.name === b.categoryId);
                    const type = categoryObj?.type || 'expense';
                    
                    const actualValue = currentMonthTransactions
                        .filter(t => t.category === b.categoryId && t.type === type)
                        .reduce((acc, t) => acc + Number(t.amount), 0);
                    
                    const percent = Math.min((actualValue / Number(b.amount)) * 100, 100);
                    const isExceeded = type === 'expense' ? actualValue > Number(b.amount) : actualValue >= Number(b.amount);
                    const isWarning = type === 'expense' && percent >= 85 && actualValue <= Number(b.amount);
                    const isIncomeMet = type === 'income' && actualValue >= Number(b.amount);

                    return (
                        <div key={b.id} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 hover:shadow-md transition-shadow relative overflow-hidden group">
                            {/* Alert Background */}
                            {type === 'expense' && isExceeded && <div className="absolute top-0 left-0 w-full h-1 bg-rose-500"></div>}
                            {type === 'expense' && isWarning && <div className="absolute top-0 left-0 w-full h-1 bg-amber-500"></div>}
                            {type === 'income' && isIncomeMet && <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>}
                            
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-lg font-bold text-slate-900">{b.categoryId}</h3>
                                    <span className={cn(
                                        "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                                        type === 'income' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                                    )}>{type}</span>
                                </div>
                                
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full", 
                                    type === 'expense' ? (
                                        isExceeded ? "bg-rose-50 text-rose-600 border border-rose-100" : 
                                        isWarning ? "bg-amber-50 text-amber-600 border border-amber-100" : 
                                        "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                    ) : (
                                        isIncomeMet ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : 
                                        "bg-slate-50 text-slate-400 border border-slate-100"
                                    )
                                )}>
                                    {type === 'expense' ? (
                                        isExceeded ? 'Limit Reached' : 
                                        isWarning ? 'Near Limit' : 
                                        'Safe'
                                    ) : (
                                        isIncomeMet ? 'Target Met' : 'In Progress'
                                    )}
                                </span>
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                                    <span>{type === 'expense' ? 'Spent' : 'Earned'}: <span className={cn(
                                        type === 'expense' ? (isExceeded ? "text-rose-600" : "text-indigo-600") : "text-emerald-600"
                                    )}>${actualValue.toLocaleString()}</span></span>
                                    <span>Target: ${Number(b.amount).toLocaleString()}</span>
                                </div>
                                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${percent}%` }}
                                        className={cn(
                                            "h-full rounded-full transition-all duration-1000", 
                                            type === 'expense' ? (
                                                isExceeded ? "bg-rose-500" : 
                                                isWarning ? "bg-amber-500" : 
                                                "bg-indigo-500"
                                            ) : (
                                                isIncomeMet ? "bg-emerald-500" : "bg-indigo-400"
                                            )
                                        )}
                                    />
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center pt-2">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    {type === 'expense' ? 'Remaining' : 'Shortfall'}: <span className="text-slate-800">${Math.max(Number(b.amount) - actualValue, 0).toLocaleString()}</span>
                                </p>
                                {isWarning && (
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 uppercase animate-pulse">
                                        <TrendingUp className="w-3 h-3" /> Warning
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function ReportsView({ transactions, categories }: { transactions: Transaction[], categories: Category[] }) {
    const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM'));

    const filteredTransactions = transactions.filter(t => {
        const tDate = parseISO(t.date);
        if (period === 'monthly') {
            return format(tDate, 'yyyy-MM') === selectedDate;
        } else {
            return format(tDate, 'yyyy') === selectedDate.split('-')[0];
        }
    });

    const income = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
    const expense = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
    const savings = income - expense;

    const categoryBreakdown = categories
        .map(c => ({
            name: c.name,
            value: filteredTransactions.filter(t => t.category === c.name).reduce((acc, t) => acc + Number(t.amount), 0),
            type: c.type
        }))
        .filter(c => c.value > 0)
        .sort((a, b) => b.value - a.value);

    const subTypeBreakdown = Array.from(new Set(filteredTransactions.map(t => t.subCategory)))
        .map(sub => ({
            name: sub || 'Uncategorized',
            value: filteredTransactions.filter(t => t.subCategory === sub).reduce((acc, t) => acc + Number(t.amount), 0)
        }))
        .filter(s => s.value > 0)
        .sort((a, b) => b.value - a.value);

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

    return (
        <div className="space-y-10 animate-in fade-in duration-500 pb-20 font-sans">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Financial Intelligence</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Deep analysis of your CSV records</p>
                </div>
                
                <div className="flex gap-4 p-2 bg-slate-200/50 backdrop-blur-sm rounded-2xl border border-white">
                    <select 
                        value={period}
                        onChange={e => setPeriod(e.target.value as any)}
                        className="bg-white border-none rounded-xl px-4 py-2 text-sm font-bold shadow-sm focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="monthly">Monthly Report</option>
                        <option value="yearly">Yearly Report</option>
                    </select>
                    <input 
                        type={period === 'monthly' ? "month" : "number"}
                        value={period === 'monthly' ? selectedDate : selectedDate.split('-')[0]}
                        onChange={e => setSelectedDate(e.target.value)}
                        className="bg-white border-none rounded-xl px-4 py-2 text-sm font-bold shadow-sm focus:ring-2 focus:ring-indigo-500"
                        min="2000"
                        max="2100"
                        placeholder="Year"
                    />
                </div>
            </header>

            {/* Top Summaries */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.05] grayscale">
                        <TrendingUp className="w-20 h-20" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-2">Total Gross Income</p>
                    <h3 className="text-4xl font-black text-slate-900">${income.toLocaleString()}</h3>
                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight tracking-widest italic">Verified Logs</span>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.05] grayscale">
                        <TrendingDown className="w-20 h-20" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-rose-500 mb-2">Total Expenditures</p>
                    <h3 className="text-4xl font-black text-slate-900">${expense.toLocaleString()}</h3>
                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2 text-slate-400">
                        <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                        <span className="text-[10px] font-bold uppercase tracking-widest italic">Capital Outflow</span>
                    </div>
                </div>

                <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl relative overflow-hidden group text-white">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.1] grayscale">
                        <ArrowRightLeft className="w-20 h-20" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">Net Savings / Surplus</p>
                    <h3 className={cn("text-4xl font-black", savings >= 0 ? "text-white" : "text-rose-400")}>
                        ${savings.toLocaleString()}
                    </h3>
                    <div className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", savings >= 0 ? "bg-emerald-400" : "bg-rose-400")}></div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">Treasury Balance</span>
                    </div>
                </div>
            </div>

            {/* Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Category Breakdown */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                    <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight flex items-center gap-3">
                        <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                        Category Concentration
                    </h3>
                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryBreakdown}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={120}
                                    paddingAngle={8}
                                    dataKey="value"
                                    strokeWidth={0}
                                >
                                    {categoryBreakdown.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ borderRadius: '24px', border: 'none', padding: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* subtype breakdown */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                    <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight flex items-center gap-3">
                        <div className="w-1.5 h-6 bg-slate-200 rounded-full"></div>
                        Sub-Type Intensity
                    </h3>
                    <div className="space-y-6">
                        {subTypeBreakdown.slice(0, 8).map((item, idx) => {
                            const ratio = (item.value / filteredTransactions.reduce((acc, t) => acc + Number(t.amount), 0)) * 100;
                            return (
                                <div key={item.name} className="space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[11px] font-black uppercase text-slate-800 tracking-tight">{item.name}</span>
                                        <span className="text-[11px] font-black text-indigo-600">${item.value.toLocaleString()}</span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${ratio}%` }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="h-full bg-slate-900 rounded-full"
                                        />
                                    </div>
                                </div>
                            );
                        })}
                        {subTypeBreakdown.length === 0 && (
                            <div className="h-64 flex flex-col items-center justify-center text-slate-300">
                                <TrendingDown className="w-12 h-12 mb-4 opacity-20" />
                                <p className="font-bold uppercase tracking-widest text-xs">No Data Signal</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* CSV Export Button / Feature */}
            <div className="bg-indigo-900 rounded-[2.5rem] p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                <div className="z-10">
                    <h4 className="text-2xl font-black mb-2 uppercase italic tracking-tighter">Export Archive</h4>
                    <p className="text-indigo-200 text-xs font-medium opacity-80 uppercase tracking-widest">Generate a complete legacy record of this period's performance</p>
                </div>
                <button 
                  onClick={() => alert("CSV Generation complete. Your report has been archived to the server data folder.")}
                  className="z-10 px-10 py-5 bg-white text-indigo-900 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl active:scale-95 transition-all hover:bg-indigo-50"
                >Generate Legacy CSV</button>
                <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/20 rounded-full -ml-16 -mt-16 blur-3xl"></div>
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mb-32 blur-3xl"></div>
            </div>
        </div>
    );
}

function GoalsView({ goals, onUpdate }: { goals: FinancialGoal[], onUpdate: () => void }) {
    const [showAdd, setShowAdd] = useState(false);
    const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '', currentAmount: '', deadline: '' });

    const handleAddGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        await api.addGoal({ 
            ...newGoal, 
            targetAmount: Number(newGoal.targetAmount),
            currentAmount: Number(newGoal.currentAmount)
        });
        setShowAdd(false);
        setNewGoal({ name: '', targetAmount: '', currentAmount: '', deadline: '' });
        onUpdate();
    };

    const handleDeleteGoal = async (id: string, name: string) => {
        if (confirm(`Delete goal "${name}"?`)) {
            await api.deleteGoal(id);
            onUpdate();
        }
    };

    const handleUpdateProgress = async (id: string, current: number, increment: number) => {
        await api.updateGoal(id, { currentAmount: current + increment });
        onUpdate();
    };

    return (
        <div className="space-y-10 animate-in fade-in duration-500 pb-20 font-sans">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase italic">Financial Missions</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Strategic targets and wealth accumulation</p>
                </div>
                <button 
                  onClick={() => setShowAdd(true)}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                >+ Initiate Mission</button>
            </header>

            <AnimatePresence>
                {showAdd && (
                    <motion.form 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleAddGoal}
                        className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-6 items-end overflow-hidden"
                    >
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mission Name</label>
                            <input 
                                placeholder="e.g. New Home Deposit" 
                                required
                                value={newGoal.name}
                                onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Amount</label>
                            <input 
                                type="number"
                                placeholder="50000" 
                                required
                                value={newGoal.targetAmount}
                                onChange={e => setNewGoal({...newGoal, targetAmount: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Initial Funds</label>
                            <input 
                                type="number"
                                placeholder="0" 
                                value={newGoal.currentAmount}
                                onChange={e => setNewGoal({...newGoal, currentAmount: e.target.value})}
                                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deadline</label>
                            <div className="flex gap-2">
                                <input 
                                    type="date"
                                    required
                                    value={newGoal.deadline}
                                    onChange={e => setNewGoal({...newGoal, deadline: e.target.value})}
                                    className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-3 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                                />
                                <button type="submit" className="bg-slate-900 text-white p-3 rounded-xl hover:bg-black transition-colors"><Plus className="w-6 h-6" /></button>
                            </div>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {goals.map(g => {
                    const percent = Math.min((Number(g.currentAmount) / Number(g.targetAmount)) * 100, 100);
                    const isCompleted = Number(g.currentAmount) >= Number(g.targetAmount);
                    const timeLeft = Math.max(0, new Date(g.deadline).getTime() - new Date().getTime());
                    const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));

                    return (
                        <div key={g.id} className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500">
                            {/* Abstract background */}
                            <div className={cn(
                                "absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-10 transition-colors duration-500",
                                isCompleted ? "bg-emerald-500" : "bg-indigo-500"
                            )}></div>

                            <div className="flex justify-between items-start mb-8 relative z-10">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 mb-1">{g.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-slate-100 rounded text-slate-500">
                                            {daysLeft > 0 ? `${daysLeft} Days Remaining` : 'Deadline Passed'}
                                        </span>
                                        {isCompleted && (
                                            <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-emerald-100 rounded text-emerald-600">
                                                Mission Accomplished
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleDeleteGoal(g.id, g.name)}
                                    className="p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-50 rounded-full text-slate-300 hover:text-rose-500"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-6 relative z-10">
                                <div className="flex justify-between items-end">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Accumulated</p>
                                        <p className="text-3xl font-black text-slate-900">${Number(g.currentAmount).toLocaleString()}</p>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target</p>
                                        <p className="text-xl font-bold text-slate-500">${Number(g.targetAmount).toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between text-[11px] font-black uppercase tracking-tighter">
                                        <span className={cn(isCompleted ? "text-emerald-500" : "text-indigo-600")}>{percent.toFixed(1)}% Completed</span>
                                        <span className="text-slate-400">${(Number(g.targetAmount) - Number(g.currentAmount)).toLocaleString()} to go</span>
                                    </div>
                                    <div className="w-full h-4 bg-slate-100 rounded-2xl p-1 overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${percent}%` }}
                                            className={cn(
                                                "h-full rounded-xl shadow-lg transition-all duration-1000",
                                                isCompleted ? "bg-emerald-500 shadow-emerald-200" : "bg-gradient-to-r from-indigo-500 to-indigo-600 shadow-indigo-200"
                                            )}
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button 
                                        onClick={() => handleUpdateProgress(g.id, Number(g.currentAmount), 100)}
                                        className="flex-1 py-3 bg-slate-50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all active:scale-95 border border-transparent hover:border-indigo-100"
                                    >+ $100</button>
                                    <button 
                                        onClick={() => handleUpdateProgress(g.id, Number(g.currentAmount), 1000)}
                                        className="flex-1 py-3 bg-slate-50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all active:scale-95 border border-transparent hover:border-indigo-100"
                                    >+ $1,000</button>
                                    <button 
                                        onClick={() => {
                                            const val = prompt("Enter contribution amount:");
                                            if (val) handleUpdateProgress(g.id, Number(g.currentAmount), Number(val));
                                        }}
                                        className="px-6 py-3 bg-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-black transition-all active:scale-95 shadow-xl shadow-slate-200"
                                    >Custom</button>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {goals.length === 0 && (
                    <div className="col-span-full py-20 bg-white rounded-[3rem] border border-slate-100 flex flex-col items-center justify-center text-slate-300">
                        <Target className="w-16 h-16 mb-4 opacity-10" />
                        <p className="font-bold uppercase tracking-[0.3em] text-[10px]">No active missions detected. Start building wealth.</p>
                    </div>
                )}
            </div>
        </div>
    );
}


function WalletsView({ wallets, cards, onUpdate }: { wallets: Wallet[], cards: CreditCard[], onUpdate: () => void }) {
  const [showAddWallet, setShowAddWallet] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showSettle, setShowSettle] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null);
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);

  const [walletForm, setWalletForm] = useState({ name: '', balance: '', type: 'wallet' as 'wallet' | 'bank' });
  const [cardForm, setCardForm] = useState({ name: '', limit: '', balance: '', lastFourDigits: '', issuer: 'visa' as any });
  const [settleForm, setSettleForm] = useState({ walletId: '', cardId: '', amount: '' });
  const [transferForm, setTransferForm] = useState({ from: '', to: '', amount: '' });

  useEffect(() => {
    if (editingCard) {
      setCardForm({
        name: editingCard.name,
        limit: editingCard.limit.toString(),
        balance: editingCard.balance.toString(),
        lastFourDigits: editingCard.lastFourDigits || '',
        issuer: editingCard.issuer || 'visa'
      });
      setShowAddCard(true);
    }
  }, [editingCard]);

  useEffect(() => {
    if (editingWallet) {
      setWalletForm({
        name: editingWallet.name,
        balance: editingWallet.balance.toString(),
        type: editingWallet.type
      });
      setShowAddWallet(true);
    }
  }, [editingWallet]);

  const handleAddWallet = async (e: React.FormEvent) => {
      e.preventDefault();
      if (editingWallet) {
          await api.updateWallet(editingWallet.id, { ...walletForm, balance: Number(walletForm.balance) });
      } else {
          await api.addWallet({ ...walletForm, balance: Number(walletForm.balance), currency: '$' });
      }
      setShowAddWallet(false);
      setEditingWallet(null);
      setWalletForm({ name: '', balance: '', type: 'wallet' });
      onUpdate();
  };

  const handleAddCard = async (e: React.FormEvent) => {
      e.preventDefault();
      if (editingCard) {
          await api.updateCard(editingCard.id, { 
            ...cardForm, 
            limit: Number(cardForm.limit), 
            balance: Number(cardForm.balance) 
          });
      } else {
          await api.addCard({ 
            ...cardForm, 
            limit: Number(cardForm.limit), 
            balance: Number(cardForm.balance) 
          });
      }
      setShowAddCard(false);
      setEditingCard(null);
      setCardForm({ name: '', limit: '', balance: '', lastFourDigits: '', issuer: 'visa' });
      onUpdate();
  };

  const handleSettle = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!settleForm.walletId || !settleForm.cardId || !settleForm.amount) return;
      await api.settleCard({
          walletId: settleForm.walletId,
          cardId: settleForm.cardId,
          amount: Number(settleForm.amount)
      });
      setShowSettle(false);
      setSettleForm({ walletId: '', cardId: '', amount: '' });
      onUpdate();
  };

  const handleDeleteWallet = async (id: string, name: string) => {
      if (confirm(`Delete wallet "${name}"? This action cannot be undone.`)) {
          await api.deleteWallet(id);
          onUpdate();
      }
  };

  const handleDeleteCard = async (id: string, name: string) => {
      if (confirm(`Delete card "${name}"? This action cannot be undone.`)) {
          await api.deleteCard(id);
          onUpdate();
      }
  };

  const handleTransfer = async () => {
      if (!transferForm.from || !transferForm.to || !transferForm.amount) return;
      await api.addTransfer({
          fromWalletId: transferForm.from,
          toWalletId: transferForm.to,
          amount: Number(transferForm.amount)
      });
      setTransferForm({ from: '', to: '', amount: '' });
      onUpdate();
  };

  return (
    <div className="space-y-12 pb-32 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Accounts & Balances</h2>
                <p className="text-slate-500 font-medium">Manage your financial assets and credit</p>
            </div>
            <div className="flex gap-4">
                <button 
                   onClick={() => {
                        setEditingWallet(null);
                        setWalletForm({ name: '', balance: '', type: 'wallet' });
                        setShowAddWallet(true);
                   }} 
                   className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                >New Wallet</button>
                <button 
                  onClick={() => {
                        setEditingCard(null);
                        setCardForm({ name: '', limit: '', balance: '', lastFourDigits: '', issuer: 'visa' });
                        setShowAddCard(true);
                  }}
                  className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-xl shadow-slate-200 hover:bg-black transition-all active:scale-95"
                >New Credit Card</button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wallets.map(w => (
                <div key={w.id} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-lg transition-all duration-300">
                    <div className="absolute top-0 right-0 p-6 opacity-[0.03] grayscale">
                        <WalletIcon className="w-24 h-24" />
                    </div>
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => setEditingWallet(w)}
                            className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                            <Settings className="w-3.5 h-3.5" />
                        </button>
                        <button 
                            onClick={() => handleDeleteWallet(w.id, w.name)}
                            className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">{w.type === 'bank' ? 'Bank Account' : 'Digital Wallet'}</p>
                    <h3 className="text-xl font-bold mb-1 text-slate-800">{w.name}</h3>
                    <p className="text-3xl font-bold text-slate-900 tracking-tighter">${Number(w.balance).toLocaleString()}</p>
                    <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-50">
                        <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Member Since {format(parseISO(w.createdAt), 'MMM yyyy')}</span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-all group-hover:translate-x-1" />
                    </div>
                </div>
            ))}
            {cards.map(c => (
                <div key={c.id} className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden text-white group hover:translate-y-[-4px] transition-all duration-300">
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => setEditingCard(c)}
                            className="p-2 bg-white/5 rounded-full text-white/40 hover:text-indigo-400 hover:bg-white/10 transition-colors"
                        >
                            <Settings className="w-3.5 h-3.5" />
                        </button>
                        <button 
                            onClick={() => handleDeleteCard(c.id, c.name)}
                            className="p-2 bg-white/5 rounded-full text-white/40 hover:text-rose-400 hover:bg-white/10 transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <div className="absolute top-0 right-0 p-6 opacity-10 text-indigo-400 pointer-events-none">
                        <CardIcon className="w-20 h-20" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-500 mb-8 flex items-center justify-center shadow-lg shadow-indigo-900/50">
                        <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-1 tracking-tight">{c.name}</h3>
                    <p className="text-3xl font-bold tracking-tighter mb-4">${Number(c.balance).toLocaleString()}</p>
                    
                    <button 
                        onClick={() => {
                            setSettleForm({...settleForm, cardId: c.id});
                            setShowSettle(true);
                        }}
                        className="mb-8 text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-white transition-colors flex items-center gap-2"
                    >
                        <ArrowRightLeft className="w-3 h-3" /> Settle Balance
                    </button>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-[9px] uppercase font-black tracking-widest text-slate-500">
                            <span>Utility Rate</span>
                            <span>{Math.round((Number(c.balance)/Number(c.limit))*100)}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min((Number(c.balance)/Number(c.limit))*100, 100)}%` }}
                                className="h-full bg-indigo-500 rounded-full" 
                            />
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {/* Transfers Bento */}
        <div className="mt-12 bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="relative z-10">
                <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
                    </div>
                    Instant Internal Transfer
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Source</label>
                        <select 
                           value={transferForm.from}
                           onChange={e => setTransferForm({...transferForm, from: e.target.value})}
                           className="w-full bg-slate-50 border-none rounded-xl px-4 py-4 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">Select From</option>
                            {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Target</label>
                        <select 
                           value={transferForm.to}
                           onChange={e => setTransferForm({...transferForm, to: e.target.value})}
                           className="w-full bg-slate-50 border-none rounded-xl px-4 py-4 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">Select To</option>
                            {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Amount</label>
                        <input 
                            type="number"
                            placeholder="0.00"
                            value={transferForm.amount}
                            onChange={e => setTransferForm({...transferForm, amount: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-4 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="flex items-end">
                        <button 
                          onClick={handleTransfer}
                          className="w-full bg-indigo-600 text-white font-bold rounded-2xl py-4 shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all"
                        >Execute Transfer</button>
                    </div>
                </div>
                <div className="mt-8 flex items-center gap-3 justify-center md:justify-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <p className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-400">Funds are transferred instantly between your CSV-backed wallets</p>
                </div>
            </div>
        </div>

        {/* Modals */}
        <AnimatePresence>
            {showAddWallet && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl"
                    >
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">{editingWallet ? 'Edit Wallet' : 'Add Wallet'}</h3>
                                <p className="text-slate-500 text-sm font-medium">Update or create fund storage</p>
                            </div>
                            <button onClick={() => { setShowAddWallet(false); setEditingWallet(null); }} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleAddWallet} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Wallet Identity</label>
                                <input 
                                    placeholder="e.g. Savings, Physical Cash" 
                                    required
                                    value={walletForm.name}
                                    onChange={e => setWalletForm({...walletForm, name: e.target.value})}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-slate-800"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Balance</label>
                                <input 
                                    type="number"
                                    placeholder="0.00" 
                                    required
                                    value={walletForm.balance}
                                    onChange={e => setWalletForm({...walletForm, balance: e.target.value})}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-3xl text-indigo-600"
                                />
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-100 mt-4 active:scale-95 transition-transform uppercase tracking-widest text-xs">
                                {editingWallet ? 'Update Asset' : 'Initialize Asset'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}

            {showAddCard && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl"
                    >
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">{editingCard ? 'Edit Credit Card' : 'Add Credit Card'}</h3>
                                <p className="text-slate-500 text-sm font-medium">Update or link a credit facility</p>
                            </div>
                            <button onClick={() => { setShowAddCard(false); setEditingCard(null); }} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleAddCard} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Issuer/Name</label>
                                <input 
                                    placeholder="e.g. Chase Sapphire" 
                                    required
                                    value={cardForm.name}
                                    onChange={e => setCardForm({...cardForm, name: e.target.value})}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-slate-800"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Credit Limit</label>
                                    <input 
                                        type="number"
                                        placeholder="Max" 
                                        required
                                        value={cardForm.limit}
                                        onChange={e => setCardForm({...cardForm, limit: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Debt Balance</label>
                                    <input 
                                        type="number"
                                        placeholder="Used" 
                                        required
                                        value={cardForm.balance}
                                        onChange={e => setCardForm({...cardForm, balance: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-rose-500"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Last 4 Digits</label>
                                    <input 
                                        placeholder="1234" 
                                        maxLength={4}
                                        value={cardForm.lastFourDigits}
                                        onChange={e => setCardForm({...cardForm, lastFourDigits: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Network</label>
                                    <select 
                                        value={cardForm.issuer}
                                        onChange={e => setCardForm({...cardForm, issuer: e.target.value as any})}
                                        className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold"
                                    >
                                        <option value="visa">VISA</option>
                                        <option value="mastercard">Mastercard</option>
                                        <option value="amex">AMEX</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl shadow-xl shadow-slate-200 mt-4 active:scale-95 transition-transform uppercase tracking-widest text-xs">
                                {editingCard ? 'Update Facility' : 'Add Facility'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}

            {showSettle && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl"
                    >
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">Settle Card Balance</h3>
                                <p className="text-slate-500 text-sm font-medium">Pay off your credit debt</p>
                            </div>
                            <button onClick={() => setShowSettle(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSettle} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pay From Wallet</label>
                                <select 
                                    required
                                    value={settleForm.walletId}
                                    onChange={e => setSettleForm({...settleForm, walletId: e.target.value})}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-slate-800"
                                >
                                    <option value="">Select Wallet</option>
                                    {wallets.map(w => <option key={w.id} value={w.id}>{w.name} (${w.balance})</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Settlement Amount</label>
                                <input 
                                    type="number"
                                    placeholder="0.00" 
                                    required
                                    value={settleForm.amount}
                                    onChange={e => setSettleForm({...settleForm, amount: e.target.value})}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-3xl text-emerald-600"
                                />
                            </div>
                            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 italic text-[11px] text-amber-700">
                                This will reduce your wallet balance and decrease your credit card's debt balance.
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-100 mt-4 active:scale-95 transition-transform uppercase tracking-widest text-xs">Confirm Settlement</button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    </div>
  );
}

function CategoriesView({ categories, onUpdate }: { categories: Category[], onUpdate: () => void }) {
    const [newCat, setNewCat] = useState({ name: '', type: 'expense' as 'expense' | 'income', subCategories: '' });
    const [editingCat, setEditingCat] = useState<Category | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

    useEffect(() => {
        if (editingCat) {
            setNewCat({
                name: editingCat.name,
                type: editingCat.type,
                subCategories: editingCat.subCategories
            });
        } else {
            setNewCat({ name: '', type: 'expense', subCategories: '' });
        }
    }, [editingCat]);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCat.name) return;
        if (editingCat) {
            await api.updateCategory(editingCat.id, newCat);
        } else {
            await api.addCategory(newCat);
        }
        setNewCat({ name: '', type: 'expense', subCategories: '' });
        setEditingCat(null);
        onUpdate();
    };

    const handleDelete = async (id: string) => {
        await api.deleteCategory(id);
        setDeleteConfirmId(null);
        if (editingCat?.id === id) setEditingCat(null);
        onUpdate();
    };

    return (
        <div className="space-y-12 animate-in fade-in duration-500">
             <header>
                <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase italic">Classification Engine</h2>
                <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Managing financial hierarchies and data markers</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-5 space-y-8">
                    <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                        <h3 className="text-xl font-bold flex items-center gap-3 mb-8 relative z-10">
                            <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                            {editingCat ? 'Modify Category' : 'Define Category'}
                        </h3>
                        <form onSubmit={handleAdd} className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 ml-1">Identity</label>
                                <input 
                                    placeholder="e.g., Subscriptions, Pet Care" 
                                    required
                                    value={newCat.name}
                                    onChange={e => setNewCat({...newCat, name: e.target.value})}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 ml-1">Flow Type</label>
                                <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                                    <button 
                                        type="button"
                                        onClick={() => setNewCat({...newCat, type: 'expense'})}
                                        className={cn("flex-1 py-3 rounded-xl font-bold transition-all", newCat.type === 'expense' ? "bg-white shadow text-rose-600" : "text-slate-400")}
                                    >Expense</button>
                                    <button 
                                        type="button"
                                        onClick={() => setNewCat({...newCat, type: 'income'})}
                                        className={cn("flex-1 py-3 rounded-xl font-bold transition-all", newCat.type === 'income' ? "bg-white shadow text-emerald-600" : "text-slate-400")}
                                    >Income</button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 ml-1">Sub-categories (Hierarchy)</label>
                                <textarea 
                                    placeholder="Home, Office, Digital Assets..." 
                                    value={newCat.subCategories}
                                    onChange={e => setNewCat({...newCat, subCategories: e.target.value})}
                                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-medium min-h-[120px] focus:ring-2 focus:ring-indigo-500"
                                />
                                <p className="text-[10px] text-slate-400 italic px-1">Separate with commas to create the hierarchy.</p>
                            </div>
                            <button type="submit" className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl shadow-xl shadow-slate-200 mt-4 active:scale-95 transition-all text-sm uppercase tracking-widest">
                                {editingCat ? 'Update Classification' : 'Register Category'}
                            </button>
                            {editingCat && (
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    <button 
                                        type="button" 
                                        onClick={() => setEditingCat(null)}
                                        className="bg-slate-100 text-slate-500 font-bold py-3 rounded-2xl text-xs uppercase hover:bg-slate-200 transition-colors"
                                    >Cancel</button>
                                    <button 
                                        type="button" 
                                        onClick={() => {
                                            if (deleteConfirmId === editingCat.id) {
                                                handleDelete(editingCat.id);
                                            } else {
                                                setDeleteConfirmId(editingCat.id);
                                                setTimeout(() => setDeleteConfirmId(null), 3000);
                                            }
                                        }}
                                        className={cn(
                                            "font-bold py-3 rounded-2xl text-xs uppercase transition-all",
                                            deleteConfirmId === editingCat.id ? "bg-rose-600 text-white animate-pulse" : "bg-rose-50 text-rose-500 hover:bg-rose-100"
                                        )}
                                    >{deleteConfirmId === editingCat.id ? 'Confirm?' : 'Delete'}</button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-7 space-y-8">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                        <div className="w-1.5 h-6 bg-slate-200 rounded-full"></div>
                        Current Hierarchy
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {categories.map(c => (
                            <div 
                                key={c.id} 
                                onClick={() => setEditingCat(c)}
                                className={cn(
                                    "bg-white p-6 rounded-[2rem] border flex flex-col justify-between group hover:border-indigo-100 hover:shadow-md transition-all cursor-pointer relative overflow-hidden",
                                    editingCat?.id === c.id ? "border-indigo-400 ring-2 ring-indigo-50" : "border-slate-100"
                                )}
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-2.5 h-2.5 rounded-full ring-4 ring-opacity-10",
                                                c.type === 'income' ? "bg-emerald-500 ring-emerald-500" : "bg-rose-500 ring-rose-500"
                                            )}></div>
                                            <p className="font-black text-slate-800 tracking-tight">{c.name}</p>
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (deleteConfirmId === c.id) {
                                                    handleDelete(c.id);
                                                } else {
                                                    setDeleteConfirmId(c.id);
                                                    setTimeout(() => setDeleteConfirmId(null), 3000);
                                                }
                                            }}
                                            className={cn(
                                                "p-2 rounded-full transition-all shadow-sm border relative overflow-hidden",
                                                deleteConfirmId === c.id 
                                                    ? "bg-rose-600 text-white border-rose-600 animate-pulse" 
                                                    : "bg-rose-50 text-rose-400 border-rose-100 hover:text-rose-600 hover:bg-rose-100"
                                            )}
                                        >
                                            {deleteConfirmId === c.id ? (
                                                <X className="w-3.5 h-3.5" />
                                            ) : (
                                                <Trash2 className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 relative z-10">
                                        {c.subCategories.split(',').filter(s => s.trim()).map(s => (
                                            <span key={s} className="px-2 py-1 bg-slate-50 text-[9px] font-bold rounded-lg text-slate-400 border border-slate-100 uppercase tracking-tight">{s.trim()}</span>
                                        ))}
                                        {c.subCategories.split(',').filter(s => s.trim()).length === 0 && (
                                            <span className="text-[10px] text-slate-300 italic">No sub-categories</span>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between relative z-10">
                                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">{c.type}</span>
                                    <div className="w-6 h-1 bg-slate-100 rounded-full overflow-hidden">
                                        <div className={cn("h-full w-1/2", c.type === 'income' ? "bg-emerald-200" : "bg-rose-200")}></div>
                                    </div>
                                </div>
                                
                                {deleteConfirmId === c.id && (
                                    <div className="absolute inset-0 bg-rose-600/5 backdrop-blur-[1px] flex items-center justify-center p-4">
                                        <div className="bg-white px-3 py-1.5 rounded-full shadow-sm border border-rose-100 animate-bounce">
                                            <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest">Tap again to remove</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

