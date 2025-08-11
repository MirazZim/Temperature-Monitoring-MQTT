const express = require('express');
const cors = require('cors');
const temperatureRoutes = require('./routes/temperatureRoutes');

const app = express();

// Configure CORS for API routes
app.use(cors({
  origin: 'http://localhost:5173', // Vite frontend origin
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(cors());
app.use(express.json());



app.use('/api/temperature', temperatureRoutes);

module.exports = app;