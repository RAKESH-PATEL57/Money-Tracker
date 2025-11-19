// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
// Replace 'mongodb://localhost:27017/moneyapp' with your MongoDB Atlas URI if using cloud
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ DB Connection Error:', err));

// Define Schema & Model
const TransactionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  date: { type: String, default: () => new Date().toLocaleDateString() }
});

const Transaction = mongoose.model('Transaction', TransactionSchema);

// --- API Routes ---

// GET: Fetch all transactions
app.get('/api/transactions', async (req, res) => {
    console.log("Received GET request for /api/transactions");
  try {
    const transactions = await Transaction.find().sort({ _id: -1 }); // Newest first
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});

// POST: Add a transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const { title, amount, type } = req.body;
    const newTx = new Transaction({ title, amount, type });
    await newTx.save();
    res.status(201).json(newTx);
  } catch (error) {
    res.status(400).json({ error: 'Failed to add transaction' });
  }
});

// DELETE: Remove a transaction
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    await Transaction.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});