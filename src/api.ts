import { Wallet, CreditCard, Category, Transaction, Budget, FinancialGoal } from "./types";

const API_BASE = "/api";

export const api = {
  // Wallets
  getWallets: () => fetch(`${API_BASE}/wallets`).then(r => r.json()),
  addWallet: (wallet: Partial<Wallet>) => fetch(`${API_BASE}/wallets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(wallet)
  }).then(r => r.json()),
  updateWallet: (id: string, wallet: Partial<Wallet>) => fetch(`${API_BASE}/wallets/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(wallet)
  }).then(r => r.json()),
  deleteWallet: (id: string) => fetch(`${API_BASE}/wallets/${id}`, {
    method: "DELETE"
  }).then(r => r.json()),

  // Credit Cards
  getCards: () => fetch(`${API_BASE}/cards`).then(r => r.json()),
  addCard: (card: Partial<CreditCard>) => fetch(`${API_BASE}/cards`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(card)
  }).then(r => r.json()),
  updateCard: (id: string, card: Partial<CreditCard>) => fetch(`${API_BASE}/cards/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(card)
  }).then(r => r.json()),
  deleteCard: (id: string) => fetch(`${API_BASE}/cards/${id}`, {
    method: "DELETE"
  }).then(r => r.json()),

  // Categories
  getCategories: () => fetch(`${API_BASE}/categories`).then(r => r.json()),
  addCategory: (cat: Partial<Category>) => fetch(`${API_BASE}/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cat)
  }).then(r => r.json()),
  updateCategory: (id: string, cat: Partial<Category>) => fetch(`${API_BASE}/categories/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cat)
  }).then(r => r.json()),
  deleteCategory: (id: string) => fetch(`${API_BASE}/categories/${id}`, {
    method: "DELETE"
  }).then(r => r.json()),

  // Transactions
  getTransactions: () => fetch(`${API_BASE}/transactions`).then(r => r.json()),
  addTransaction: (tx: Partial<Transaction>) => fetch(`${API_BASE}/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tx)
  }).then(r => r.json()),
  deleteTransaction: (id: string) => fetch(`${API_BASE}/transactions/${id}`, {
    method: "DELETE"
  }).then(r => r.json()),

  // Transfers
  addTransfer: (transfer: { fromWalletId: string, toWalletId: string, amount: number }) => fetch(`${API_BASE}/transfers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transfer)
  }).then(r => r.json()),
  settleCard: (data: { walletId: string, cardId: string, amount: number }) => fetch(`${API_BASE}/settle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // Budgets
  getBudgets: () => fetch(`${API_BASE}/budgets`).then(r => r.json()),
  addBudget: (budget: Partial<Budget>) => fetch(`${API_BASE}/budgets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(budget)
  }).then(r => r.json()),

  // Financial Goals
  getGoals: () => fetch(`${API_BASE}/goals`).then(r => r.json()),
  addGoal: (goal: Partial<FinancialGoal>) => fetch(`${API_BASE}/goals`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(goal)
  }).then(r => r.json()),
  updateGoal: (id: string, goal: Partial<FinancialGoal>) => fetch(`${API_BASE}/goals/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(goal)
  }).then(r => r.json()),
  deleteGoal: (id: string) => fetch(`${API_BASE}/goals/${id}`, {
    method: "DELETE"
  }).then(r => r.json())
};
