const Temperature = require('../models/Temperature');

// controllers/temperatureController.js
exports.getAllTemperatures = async (req, res) => {
  try {
    const temps = await Temperature.getAll();
    // Ensure we always return an array
    res.json(Array.isArray(temps) ? temps : []);
  } catch (err) {
    console.error(err.message);
    res.status(500).json([]); // Return empty array on error
  }
};

exports.getLatestTemperature = async (req, res) => {
  try {
    const temp = await Temperature.getLatest();
    res.json(temp);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};