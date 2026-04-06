import pool from '../db/pool.js';

// ============================================================
// Funciones de cálculo puras
// ============================================================

export function calcBMI(weight_kg, height_cm) {
  const h = height_cm / 100;
  const bmi = weight_kg / (h * h);
  let category;
  if (bmi < 18.5) category = 'Bajo peso';
  else if (bmi < 25) category = 'Normal';
  else if (bmi < 30) category = 'Sobrepeso';
  else if (bmi < 35) category = 'Obesidad I';
  else if (bmi < 40) category = 'Obesidad II';
  else category = 'Obesidad III';
  return { bmi: +bmi.toFixed(2), category };
}

export function calcBMR(weight_kg, height_cm, age, gender) {
  // Mifflin-St Jeor
  if (gender === 'male') return 10 * weight_kg + 6.25 * height_cm - 5 * age + 5;
  return 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;
}

export function calcTDEE(bmr, activity_level) {
  return +(bmr * activity_level).toFixed(2);
}

export function calcTargetCalories(tdee, goal) {
  if (goal === 'lose_fat') return +(tdee - 500).toFixed(2);
  if (goal === 'gain_muscle') return +(tdee + 500).toFixed(2);
  return tdee;
}

export function calcMacros(weight_kg, target_calories, goal) {
  // Proteína: 1.8g/kg (rango 1.6-2.2)
  const protein_g = +(weight_kg * 1.8).toFixed(2);
  // Grasas: 25% de calorías totales
  const fat_g = +((target_calories * 0.25) / 9).toFixed(2);
  // Carbos: restante
  const protein_cal = protein_g * 4;
  const fat_cal = fat_g * 9;
  const carbs_g = +((target_calories - protein_cal - fat_cal) / 4).toFixed(2);
  return { protein_g, fat_g, carbs_g: Math.max(carbs_g, 0) };
}

export function calcOneRM(weight_kg, reps) {
  // Fórmula Brzycki
  return +(weight_kg * (1 + 0.0333 * reps)).toFixed(2);
}

export function calcWater(weight_kg) {
  return Math.round(weight_kg * 35);
}

// ============================================================
// Endpoint: calcular y guardar métricas del cliente
// ============================================================
export const saveMetrics = async (req, res) => {
  const { weight_kg, height_cm, age, gender, activity_level, goal } = req.body;

  // Validaciones básicas
  if (weight_kg < 20 || weight_kg > 300) return res.status(400).json({ message: 'Peso fuera de rango (20-300 kg)' });
  if (height_cm < 100 || height_cm > 250) return res.status(400).json({ message: 'Altura fuera de rango (100-250 cm)' });
  if (age < 10 || age > 100) return res.status(400).json({ message: 'Edad fuera de rango (10-100)' });

  const { bmi, category: bmi_category } = calcBMI(weight_kg, height_cm);
  const bmr = +calcBMR(weight_kg, height_cm, age, gender).toFixed(2);
  const tdee = calcTDEE(bmr, activity_level || 1.55);
  const target_calories = calcTargetCalories(tdee, goal || 'maintain');
  const { protein_g, fat_g, carbs_g } = calcMacros(weight_kg, target_calories, goal);
  const water_ml = calcWater(weight_kg);

  try {
    const { rows } = await pool.query(
      `INSERT INTO client_metrics
        (user_id, weight_kg, height_cm, age, gender, activity_level, goal,
         bmi, bmi_category, bmr, tdee, target_calories, protein_g, fat_g, carbs_g, water_ml)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING *`,
      [req.user.id, weight_kg, height_cm, age, gender, activity_level || 1.55, goal || 'maintain',
       bmi, bmi_category, bmr, tdee, target_calories, protein_g, fat_g, carbs_g, water_ml]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getLatestMetrics = async (req, res) => {
  const userId = req.params.userId || req.user.id;
  try {
    const { rows } = await pool.query(
      'SELECT * FROM client_metrics WHERE user_id = $1 ORDER BY recorded_at DESC LIMIT 1',
      [userId]
    );
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMetricsHistory = async (req, res) => {
  const userId = req.params.userId || req.user.id;
  try {
    const { rows } = await pool.query(
      'SELECT * FROM client_metrics WHERE user_id = $1 ORDER BY recorded_at DESC LIMIT 20',
      [userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Endpoint: calcular 1RM y guardar
export const logOneRM = async (req, res) => {
  const { exercise_name, weight_kg, reps } = req.body;
  if (weight_kg <= 0 || reps <= 0 || reps > 30) return res.status(400).json({ message: 'Datos inválidos para 1RM' });
  const one_rm = calcOneRM(weight_kg, reps);
  try {
    const { rows } = await pool.query(
      'INSERT INTO one_rm_logs (user_id, exercise_name, weight_kg, reps, one_rm) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [req.user.id, exercise_name, weight_kg, reps, one_rm]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOneRMLogs = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM one_rm_logs WHERE user_id = $1 ORDER BY logged_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Endpoint: preview de cálculos sin guardar
export const previewCalculations = (req, res) => {
  const { weight_kg, height_cm, age, gender, activity_level, goal } = req.body;
  if (!weight_kg || !height_cm || !age || !gender) {
    return res.status(400).json({ message: 'Faltan campos requeridos' });
  }
  const { bmi, category } = calcBMI(weight_kg, height_cm);
  const bmr = +calcBMR(weight_kg, height_cm, age, gender).toFixed(2);
  const tdee = calcTDEE(bmr, activity_level || 1.55);
  const target_calories = calcTargetCalories(tdee, goal || 'maintain');
  const macros = calcMacros(weight_kg, target_calories, goal);
  const water_ml = calcWater(weight_kg);
  res.json({ bmi, bmi_category: category, bmr, tdee, target_calories, ...macros, water_ml });
};
