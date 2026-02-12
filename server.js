require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();

// 1. Connect to Database
connectDB();

// 2. Standard Middleware
app.use(express.json()); // Allows us to read JSON in request bodies

// 3. Mount Routes
app.use('/api/auth', authRoutes);

// 4. Global Error Handling (Optional but professional)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke on the server!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));