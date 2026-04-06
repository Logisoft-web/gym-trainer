import pool from '../db/pool.js';

export const getWorkouts = async (req, res) => {
  const userId = req.user.role === 'client' ? req.user.id : req.query.client_id;
  try {
    const { rows } = await pool.query(
      `SELECT w.*, u.name as client_name, t.name as trainer_name
       FROM workouts w
       LEFT JOIN users u ON w.assigned_to = u.id
       LEFT JOIN users t ON w.created_by = t.id
       WHERE ${req.user.role === 'client' ? 'w.assigned_to = $1' : 'w.gym_id = $1'}
       ORDER BY w.created_at DESC`,
      [req.user.role === 'client' ? userId : req.user.gym_id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getWorkoutDetail = async (req, res) => {
  try {
    const { rows: [workout] } = await pool.query('SELECT * FROM workouts WHERE id = $1', [req.params.id]);
    if (!workout) return res.status(404).json({ message: 'Rutina no encontrada' });
    const { rows: days } = await pool.query(
      'SELECT * FROM workout_days WHERE workout_id = $1 ORDER BY day_number',
      [req.params.id]
    );
    for (const day of days) {
      const { rows: exercises } = await pool.query(
        'SELECT * FROM exercises WHERE workout_day_id = $1 ORDER BY order_index',
        [day.id]
      );
      day.exercises = exercises;
    }
    res.json({ ...workout, days });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createWorkout = async (req, res) => {
  const { name, description, frequency_days, duration_weeks, assigned_to, days } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [workout] } = await client.query(
      'INSERT INTO workouts (gym_id, created_by, assigned_to, name, description, frequency_days, duration_weeks) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [req.user.gym_id, req.user.id, assigned_to, name, description, frequency_days || 3, duration_weeks || 4]
    );
    if (days?.length) {
      for (const day of days) {
        const { rows: [wd] } = await client.query(
          'INSERT INTO workout_days (workout_id, day_number, name, muscle_groups) VALUES ($1,$2,$3,$4) RETURNING id',
          [workout.id, day.day_number, day.name, day.muscle_groups || []]
        );
        if (day.exercises?.length) {
          for (let i = 0; i < day.exercises.length; i++) {
            const ex = day.exercises[i];
            await client.query(
              'INSERT INTO exercises (workout_day_id, name, sets, reps, weight_kg, rest_seconds, notes, order_index) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
              [wd.id, ex.name, ex.sets || 3, ex.reps || 10, ex.weight_kg || null, ex.rest_seconds || 60, ex.notes || null, i]
            );
          }
        }
      }
    }
    await client.query('COMMIT');
    res.status(201).json(workout);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: err.message });
  } finally { client.release(); }
};

export const deleteWorkout = async (req, res) => {
  try {
    await pool.query('DELETE FROM workouts WHERE id = $1', [req.params.id]);
    res.json({ message: 'Rutina eliminada' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
