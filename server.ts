import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import Papa from "papaparse";
import { v4 as uuidv4 } from "uuid";

const app = express();
const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

app.use(express.json());

// Helper to read CSV
const readCSV = <T>(filename: string): T[] => {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, "utf8");
  const result = Papa.parse(content, { header: true, skipEmptyLines: true });
  return result.data as T[];
};

// Helper to write CSV
const writeCSV = <T>(filename: string, data: T[]) => {
  const filePath = path.join(DATA_DIR, filename);
  const csv = Papa.unparse(data);
  fs.writeFileSync(filePath, csv);
};

// Initialize default categories if not exists
const initCategories = () => {
  const filename = "categories.csv";
  if (!fs.existsSync(path.join(DATA_DIR, filename))) {
    const defaults = [
      { id: "1", name: "Salary", type: "income", subCategories: "Full-time,Freelance,Bonus", isDefault: "true" },
      { id: "2", name: "Food", type: "expense", subCategories: "Grocery,Restaurant,Snack", isDefault: "true" },
      { id: "3", name: "Transport", type: "expense", subCategories: "Gas,Public Transport,Taxi", isDefault: "true" },
      { id: "4", name: "Shopping", type: "expense", subCategories: "Clothes,Electronics,Home", isDefault: "true" },
      { id: "5", name: "Entertainment", type: "expense", subCategories: "Movie,Game,Music", isDefault: "true" },
      { id: "6", name: "Bills", type: "expense", subCategories: "Electric,Water,Internet,Rent", isDefault: "true" },
    ];
    writeCSV(filename, defaults);
  }
};

initCategories();

// --- API Routes ---

// Wallets
app.get("/api/wallets", (req, res) => {
  res.json(readCSV("wallets.csv"));
});

app.post("/api/wallets", (req, res) => {
  const wallets = readCSV<any>("wallets.csv");
  const newWallet = { ...req.body, id: uuidv4(), createdAt: new Date().toISOString() };
  wallets.push(newWallet);
  writeCSV("wallets.csv", wallets);
  res.json(newWallet);
});

app.put("/api/wallets/:id", (req, res) => {
    let wallets = readCSV<any>("wallets.csv");
    wallets = wallets.map(w => String(w.id) === String(req.params.id) ? { ...w, ...req.body } : w);
    writeCSV("wallets.csv", wallets);
    res.json({ success: true });
});

// Credit Cards
app.get("/api/cards", (req, res) => {
  res.json(readCSV("credit_cards.csv"));
});

app.post("/api/cards", (req, res) => {
  const cards = readCSV<any>("credit_cards.csv");
  const newCard = { ...req.body, id: uuidv4(), createdAt: new Date().toISOString() };
  cards.push(newCard);
  writeCSV("credit_cards.csv", cards);
  res.json(newCard);
});

app.put("/api/cards/:id", (req, res) => {
    let cards = readCSV<any>("credit_cards.csv");
    cards = cards.map(c => String(c.id) === String(req.params.id) ? { ...c, ...req.body } : c);
    writeCSV("credit_cards.csv", cards);
    res.json({ success: true });
});

app.delete("/api/cards/:id", (req, res) => {
    let cards = readCSV<any>("credit_cards.csv");
    cards = cards.filter(c => String(c.id) !== String(req.params.id));
    writeCSV("credit_cards.csv", cards);
    res.json({ success: true });
});

app.delete("/api/wallets/:id", (req, res) => {
    let wallets = readCSV<any>("wallets.csv");
    wallets = wallets.filter(w => String(w.id) !== String(req.params.id));
    writeCSV("wallets.csv", wallets);
    res.json({ success: true });
});

// Categories
app.get("/api/categories", (req, res) => {
  res.json(readCSV("categories.csv"));
});

app.post("/api/categories", (req, res) => {
  const categories = readCSV<any>("categories.csv");
  const newCat = { ...req.body, id: uuidv4(), isDefault: "false" };
  categories.push(newCat);
  writeCSV("categories.csv", categories);
  res.json(newCat);
});

app.put("/api/categories/:id", (req, res) => {
  let categories = readCSV<any>("categories.csv");
  categories = categories.map(c => String(c.id) === String(req.params.id) ? { ...c, ...req.body } : c);
  writeCSV("categories.csv", categories);
  res.json({ success: true });
});

app.delete("/api/categories/:id", (req, res) => {
  let categories = readCSV<any>("categories.csv");
  // Optional: Prevent deleting default categories if needed
  // categories = categories.filter(c => String(c.id) !== String(req.params.id) || c.isDefault !== "true");
  categories = categories.filter(c => String(c.id) !== String(req.params.id));
  writeCSV("categories.csv", categories);
  res.json({ success: true });
});

// Transactions
app.get("/api/transactions", (req, res) => {
  res.json(readCSV("transactions.csv"));
});

app.post("/api/transactions", (req, res) => {
  const transactions = readCSV<any>("transactions.csv");
  const newTransaction = { ...req.body, id: uuidv4(), createdAt: new Date().toISOString() };
  transactions.push(newTransaction);
  writeCSV("transactions.csv", transactions);

  // Update wallet/card balance if needed
  if (req.body.walletId) {
      const wallets = readCSV<any>("wallets.csv");
      const wallet = wallets.find(w => w.id === req.body.walletId);
      if (wallet) {
          const amount = parseFloat(req.body.amount);
          wallet.balance = req.body.type === 'income' 
            ? parseFloat(wallet.balance) + amount 
            : parseFloat(wallet.balance) - amount;
          writeCSV("wallets.csv", wallets);
      }
  } else if (req.body.cardId) {
      const cards = readCSV<any>("credit_cards.csv");
      const card = cards.find(c => c.id === req.body.cardId);
      if (card) {
          const amount = parseFloat(req.body.amount);
          card.balance = parseFloat(card.balance) + amount; // Credit card balance increases with expense
          writeCSV("credit_cards.csv", cards);
      }
  }

  res.json(newTransaction);
});

app.delete("/api/transactions/:id", (req, res) => {
  let transactions = readCSV<any>("transactions.csv");
  const toDelete = transactions.find(t => t.id === req.params.id);
  
  if (toDelete) {
      // Revert balance changes
      if (toDelete.walletId) {
          const wallets = readCSV<any>("wallets.csv");
          const wallet = wallets.find(w => w.id === toDelete.walletId);
          if (wallet) {
              const amount = parseFloat(toDelete.amount);
              wallet.balance = toDelete.type === 'income' 
                ? parseFloat(wallet.balance) - amount 
                : parseFloat(wallet.balance) + amount;
              writeCSV("wallets.csv", wallets);
          }
      } else if (toDelete.cardId) {
          const cards = readCSV<any>("credit_cards.csv");
          const card = cards.find(c => c.id === toDelete.cardId);
          if (card) {
              const amount = parseFloat(toDelete.amount);
              card.balance = parseFloat(card.balance) - amount;
              writeCSV("credit_cards.csv", cards);
          }
      }
  }

  transactions = transactions.filter(t => t.id !== req.params.id);
  writeCSV("transactions.csv", transactions);
  res.json({ success: true });
});

// Transfers between wallets
app.post("/api/settle", (req, res) => {
    const { walletId, cardId, amount } = req.body;
    const wallets = readCSV<any>("wallets.csv");
    const cards = readCSV<any>("credit_cards.csv");
    const transactions = readCSV<any>("transactions.csv");

    const wallet = wallets.find(w => w.id === walletId);
    const card = cards.find(c => c.id === cardId);

    if (wallet && card) {
        wallet.balance = parseFloat(wallet.balance) - parseFloat(amount);
        card.balance = parseFloat(card.balance) - parseFloat(amount); // Debt decreases
        
        const date = new Date().toISOString().split('T')[0];
        const createdAt = new Date().toISOString();

        // Transaction for source wallet
        transactions.push({
            id: uuidv4(),
            date,
            amount,
            type: 'expense',
            category: 'Settlement',
            subCategory: 'Credit Card',
            walletId,
            note: `Settle ${card.name}`,
            createdAt
        });

        // Transaction for target card (reversal/payment)
        transactions.push({
            id: uuidv4(),
            date,
            amount,
            type: 'income',
            category: 'Settlement',
            subCategory: 'Card Payment',
            cardId,
            note: `Payment from ${wallet.name}`,
            createdAt
        });

        writeCSV("wallets.csv", wallets);
        writeCSV("credit_cards.csv", cards);
        writeCSV("transactions.csv", transactions);
        res.json({ success: true });
    } else {
        res.status(400).json({ error: "Wallet or Card not found" });
    }
});

// Transfers between wallets
app.post("/api/transfers", (req, res) => {
    const { fromWalletId, toWalletId, amount } = req.body;
    const wallets = readCSV<any>("wallets.csv");
    const transactions = readCSV<any>("transactions.csv");

    const fromWallet = wallets.find(w => w.id === fromWalletId);
    const toWallet = wallets.find(w => w.id === toWalletId);

    if (fromWallet && toWallet) {
        fromWallet.balance = parseFloat(fromWallet.balance) - parseFloat(amount);
        toWallet.balance = parseFloat(toWallet.balance) + parseFloat(amount);
        
        const date = new Date().toISOString().split('T')[0];
        const createdAt = new Date().toISOString();

        // One expense transaction for source wallet
        transactions.push({
            id: uuidv4(),
            date,
            amount,
            type: 'expense',
            category: 'Transfer',
            subCategory: 'Out',
            walletId: fromWalletId,
            note: `Transfer to ${toWallet.name}`,
            createdAt
        });

        // One income transaction for target wallet
        transactions.push({
            id: uuidv4(),
            date,
            amount,
            type: 'income',
            category: 'Transfer',
            subCategory: 'In',
            walletId: toWalletId,
            note: `Transfer from ${fromWallet.name}`,
            createdAt
        });

        writeCSV("wallets.csv", wallets);
        writeCSV("transactions.csv", transactions);
        res.json({ success: true });
    } else {
        res.status(400).json({ error: "Wallets not found" });
    }
});

// Budgets
app.get("/api/budgets", (req, res) => {
  res.json(readCSV("budgets.csv"));
});

app.post("/api/budgets", (req, res) => {
  const budgets = readCSV<any>("budgets.csv");
  const newBudget = { ...req.body, id: uuidv4() };
  budgets.push(newBudget);
  writeCSV("budgets.csv", budgets);
  res.json(newBudget);
});

// Financial Goals
app.get("/api/goals", (req, res) => {
  res.json(readCSV("goals.csv"));
});

app.post("/api/goals", (req, res) => {
  const goals = readCSV<any>("goals.csv");
  const newGoal = { 
    id: uuidv4(), 
    ...req.body, 
    currentAmount: Number(req.body.currentAmount || 0),
    targetAmount: Number(req.body.targetAmount),
    createdAt: new Date().toISOString() 
  };
  goals.push(newGoal);
  writeCSV("goals.csv", goals);
  res.json(newGoal);
});

app.put("/api/goals/:id", (req, res) => {
  let goals = readCSV<any>("goals.csv");
  goals = goals.map(g => g.id === req.params.id ? { ...g, ...req.body } : g);
  writeCSV("goals.csv", goals);
  res.json({ success: true });
});

app.delete("/api/goals/:id", (req, res) => {
  let goals = readCSV<any>("goals.csv");
  goals = goals.filter(g => g.id !== req.params.id);
  writeCSV("goals.csv", goals);
  res.json({ success: true });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    if (fs.existsSync(distPath)) {
        app.use(express.static(distPath));
        app.get("*", (req, res) => {
          res.sendFile(path.join(distPath, "index.html"));
        });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
