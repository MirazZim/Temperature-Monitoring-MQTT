const { pool } = require("../config/db");

class Temperature {
  static async create(temperatureData) {
    try {
      const [result] = await pool.promise().query(
        'INSERT INTO temperatures (value, location) VALUES (?, ?)',
        [temperatureData.value, temperatureData.location]
      );
      return result;
    } catch (err) {
      console.error('Error creating temperature:', err);
      throw err;
    }
  }

  static async getAll(limit = 100) {
    try {
      const [rows] = await pool.promise().query(
        'SELECT * FROM temperatures ORDER BY created_at DESC LIMIT ?',
        [limit]
      );
      return rows;
    } catch (err) {
      console.error('Error getting temperatures:', err);
      throw err;
    }
  }

  static async getLatest() {
    try {
      const [rows] = await pool.promise().query(
        'SELECT * FROM temperatures ORDER BY created_at DESC LIMIT 1'
      );
      return rows[0] || null;
    } catch (err) {
      console.error('Error getting latest temperature:', err);
      throw err;
    }
  }
}

module.exports = Temperature;