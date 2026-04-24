export interface Wallet {
  id: string;
  name: string;
  type: 'wallet' | 'bank';
  balance: number;
  currency: string;
  createdAt: string;
}

export interface CreditCard {
  id: string;
  name: string;
  limit: number;
  balance: number;
  dueDate: string;
  createdAt: string;
  lastFourDigits?: string;
  issuer?: 'visa' | 'mastercard' | 'amex' | 'other';
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  subCategories: string; // CSV string in database, split on load
  isDefault: boolean | string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  subCategory: string;
  walletId?: string;
  cardId?: string;
  note: string;
  createdAt: string;
}

export interface Budget {
    id: string;
    categoryId: string;
    amount: number;
    period: 'monthly';
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category?: string;
  createdAt: string;
}
