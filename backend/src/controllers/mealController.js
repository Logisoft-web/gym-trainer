import pool from '../db/pool.js';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ---- Meal Plans ----
export const getMealPlans = async (req, res) => {
  const where = req.user.role === 'client' ? 'assigned_to = $1' : 'gym_id = $1';
  const val = req.user.role === 'client' ? req.user.id : req.user.gym_id;
  try {
    const { rows } = await pool.query(`SELECT * FROM meal_plans WHERE ${where} ORDER BY created_at DESC`, [val]);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createMealPlan = async (req, res) => {
  const { name, total_calories, protein_g, fat_g, carbs_g, meals_per_day, assigned_to } = req.body;
  try {
    const { rows } = await pool.query(
      'INSERT INTO meal_plans (gym_id, created_by, assigned_to, name, total_calories, protein_g, fat_g, carbs_g, meals_per_day) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
      [req.user.gym_id, req.user.id, assigned_to, name, total_calories, protein_g, fat_g, carbs_g, meals_per_day || 5]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ---- Meal Logs (diario nutricional) ----
export const getMealLogs = async (req, res) => {
  const userId = req.user.role === 'client' ? req.user.id : req.params.userId;
  const { date } = req.query;
  let query = 'SELECT * FROM meal_logs WHERE user_id = $1';
  const params = [userId];
  if (date) {
    query += ' AND DATE(logged_at) = $2';
    params.push(date);
  }
  query += ' ORDER BY logged_at DESC';
  try {
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createMealLog = async (req, res) => {
  const { description, meal_type, estimated_calories, macros_met, meal_plan_id } = req.body;
  let photo_url = null;
  let photo_public_id = null;

  // Si viene archivo, subir a Cloudinary
  if (req.file) {
    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'gymtrainer/meals', resource_type: 'image' },
          (err, result) => err ? reject(err) : resolve(result)
        );
        stream.end(req.file.buffer);
      });
      photo_url = result.secure_url;
      photo_public_id = result.public_id;
    } catch (err) {
      return res.status(500).json({ message: 'Error subiendo imagen: ' + err.message });
    }
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO meal_logs (user_id, meal_plan_id, description, photo_url, photo_public_id, meal_type, estimated_calories, macros_met)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, meal_plan_id || null, description, photo_url, photo_public_id, meal_type, estimated_calories || null, macros_met || false]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const updateMealLog = async (req, res) => {
  const { macros_met } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE meal_logs SET macros_met = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [macros_met, req.params.id, req.user.id]
    );
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ---- Progress Photos ----
export const addProgressPhoto = async (req, res) => {
  const { notes, weight_kg } = req.body;
  if (!req.file) return res.status(400).json({ message: 'Imagen requerida' });
  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'gymtrainer/progress', resource_type: 'image' },
        (err, result) => err ? reject(err) : resolve(result)
      );
      stream.end(req.file.buffer);
    });
    const { rows } = await pool.query(
      'INSERT INTO progress_photos (user_id, photo_url, photo_public_id, notes, weight_kg) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [req.user.id, result.secure_url, result.public_id, notes, weight_kg || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getProgressPhotos = async (req, res) => {
  const userId = req.user.role === 'client' ? req.user.id : req.params.userId;
  try {
    const { rows } = await pool.query(
      'SELECT * FROM progress_photos WHERE user_id = $1 ORDER BY taken_at DESC',
      [userId]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
