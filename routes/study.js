const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// 모든 공부 기록 조회
router.get('/:user_id', async (req, res) => {
  const { user_id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM study_logs WHERE user_id = $1 ORDER BY study_date DESC', [user_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 공부 기록 추가
router.post('/', async (req, res) => {
  const { user_id, study_date, duration } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO study_logs (user_id, study_date, duration) VALUES ($1, $2, $3) RETURNING *',
      [user_id, study_date, duration]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 통계 조회 (총 공부 시간)
router.get('/:user_id/stats', async (req, res) => {
  const { user_id } = req.params;
  try {
    const result = await pool.query(
      'SELECT SUM(duration) as total_duration, COUNT(*) as sessions FROM study_logs WHERE user_id = $1',
      [user_id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
