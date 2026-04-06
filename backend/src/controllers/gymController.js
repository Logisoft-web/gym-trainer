import pool from '../db/pool.js';
import bcrypt from 'bcryptjs';

export const getGyms = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT g.*, COUNT(u.id) FILTER (WHERE u.role != 'superadmin') as member_count
       FROM gyms g LEFT JOIN users u ON u.gym_id = g.id
       GROUP BY g.id ORDER BY g.created_at DESC`
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createGym = async (req, res) => {
  const { name, address, phone } = req.body;
  try {
    const { rows } = await pool.query(
      'INSERT INTO gyms (name, address, phone) VALUES ($1,$2,$3) RETURNING *',
      [name, address || null, phone || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const updateGym = async (req, res) => {
  const { name, address, phone, is_active } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE gyms SET name=$1, address=$2, phone=$3, is_active=$4, updated_at=NOW() WHERE id=$5 RETURNING *',
      [name, address, phone, is_active, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getGymUsers = async (req, res) => {
  const gymId = req.params.gymId || req.user.gym_id;
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.username, u.role, u.is_active, u.created_at,
              cm.weight_kg, cm.bmi, cm.goal, cm.recorded_at as last_metrics
       FROM users u
       LEFT JOIN LATERAL (
         SELECT weight_kg, bmi, goal, recorded_at FROM client_metrics
         WHERE user_id = u.id ORDER BY recorded_at DESC LIMIT 1
       ) cm ON true
       WHERE u.gym_id = $1 ORDER BY u.created_at DESC`,
      [gymId]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createUser = async (req, res) => {
  const { name, username, password, role } = req.body;
  const gym_id = req.user.role === 'superadmin' ? req.body.gym_id : req.user.gym_id;
  const allowedRoles = req.user.role === 'superadmin' ? ['gym_admin','trainer','client'] : ['trainer','client'];
  if (!allowedRoles.includes(role)) return res.status(403).json({ message: 'Rol no permitido' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (name, username, password, role, gym_id) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, username, role, gym_id, created_at',
      [name, username, hash, role, gym_id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Nombre de usuario ya existe' });
    res.status(500).json({ message: err.message });
  }
};

export const updateUser = async (req, res) => {
  const { name, username, is_active } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE users SET name=$1, username=$2, is_active=$3, updated_at=NOW() WHERE id=$4 RETURNING id, name, username, role, is_active',
      [name, username, is_active, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
