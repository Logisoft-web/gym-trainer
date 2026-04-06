import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';

export const login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const { rows } = await pool.query(
      'SELECT u.*, g.name as gym_name FROM users u LEFT JOIN gyms g ON u.gym_id = g.id WHERE u.username = $1 AND u.is_active = true',
      [username]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role, gym_id: user.gym_id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({
      token,
      user: { id: user.id, name: user.name, username: user.username, role: user.role, gym_id: user.gym_id, gym_name: user.gym_name, avatar_url: user.avatar_url }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const me = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT u.id, u.name, u.username, u.role, u.gym_id, u.avatar_url, g.name as gym_name FROM users u LEFT JOIN gyms g ON u.gym_id = g.id WHERE u.id = $1',
      [req.user.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
