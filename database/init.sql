-- ============================================================
-- GYM TRAINER — Schema de Base de Datos
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLA: gyms
-- ============================================================
CREATE TABLE IF NOT EXISTS gyms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL,
  address TEXT,
  phone VARCHAR(30),
  logo_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gym_id UUID REFERENCES gyms(id) ON DELETE SET NULL,
  name VARCHAR(150) NOT NULL,
  username VARCHAR(80) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('superadmin','gym_admin','trainer','client')),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: client_metrics
-- ============================================================
CREATE TABLE IF NOT EXISTS client_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weight_kg NUMERIC(5,2) NOT NULL,
  height_cm NUMERIC(5,2) NOT NULL,
  age INTEGER NOT NULL,
  gender VARCHAR(10) CHECK (gender IN ('male','female')),
  activity_level NUMERIC(3,2) DEFAULT 1.55,
  goal VARCHAR(20) CHECK (goal IN ('lose_fat','gain_muscle','maintain')),
  bmi NUMERIC(5,2),
  bmi_category VARCHAR(30),
  bmr NUMERIC(8,2),
  tdee NUMERIC(8,2),
  target_calories NUMERIC(8,2),
  protein_g NUMERIC(7,2),
  fat_g NUMERIC(7,2),
  carbs_g NUMERIC(7,2),
  water_ml INTEGER,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: workouts
-- ============================================================
CREATE TABLE IF NOT EXISTS workouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gym_id UUID REFERENCES gyms(id) ON DELETE CASCADE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  frequency_days INTEGER DEFAULT 3 CHECK (frequency_days BETWEEN 1 AND 7),
  duration_weeks INTEGER DEFAULT 4,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: workout_days
-- ============================================================
CREATE TABLE IF NOT EXISTS workout_days (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL,
  name VARCHAR(100),
  muscle_groups TEXT[]
);

-- ============================================================
-- TABLA: exercises
-- ============================================================
CREATE TABLE IF NOT EXISTS exercises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_day_id UUID NOT NULL REFERENCES workout_days(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  sets INTEGER DEFAULT 3,
  reps INTEGER DEFAULT 10,
  weight_kg NUMERIC(6,2),
  rest_seconds INTEGER DEFAULT 60,
  notes TEXT,
  order_index INTEGER DEFAULT 0
);

-- ============================================================
-- TABLA: one_rm_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS one_rm_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_name VARCHAR(150) NOT NULL,
  weight_kg NUMERIC(6,2) NOT NULL,
  reps INTEGER NOT NULL,
  one_rm NUMERIC(7,2) NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: meal_plans
-- ============================================================
CREATE TABLE IF NOT EXISTS meal_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gym_id UUID REFERENCES gyms(id) ON DELETE CASCADE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  total_calories NUMERIC(8,2),
  protein_g NUMERIC(7,2),
  fat_g NUMERIC(7,2),
  carbs_g NUMERIC(7,2),
  meals_per_day INTEGER DEFAULT 5,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: meal_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS meal_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  meal_plan_id UUID REFERENCES meal_plans(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  photo_public_id TEXT,
  meal_type VARCHAR(20) CHECK (meal_type IN ('breakfast','morning_snack','lunch','afternoon_snack','dinner')),
  estimated_calories NUMERIC(7,2),
  macros_met BOOLEAN DEFAULT FALSE,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: progress_photos
-- ============================================================
CREATE TABLE IF NOT EXISTS progress_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  photo_public_id TEXT,
  notes TEXT,
  weight_kg NUMERIC(5,2),
  taken_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ÍNDICES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_gym      ON users(gym_id);
CREATE INDEX IF NOT EXISTS idx_users_role     ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_metrics_user   ON client_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_workouts_assigned ON workouts(assigned_to);
CREATE INDEX IF NOT EXISTS idx_meal_logs_user ON meal_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_meal_logs_date ON meal_logs(logged_at);
CREATE INDEX IF NOT EXISTS idx_progress_photos_user ON progress_photos(user_id);
