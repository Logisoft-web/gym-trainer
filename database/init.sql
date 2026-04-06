-- ============================================================
-- GYM TRAINER — Schema de Base de Datos
-- ============================================================

-- Extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLA: gyms
-- ============================================================
CREATE TABLE IF NOT EXISTS gyms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL,
  address TEXT,
  phone VARCHAR(30),
  email VARCHAR(120),
  logo_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: users (superadmin, gym_admin, trainer, client)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gym_id UUID REFERENCES gyms(id) ON DELETE SET NULL,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('superadmin','gym_admin','trainer','client')),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: client_metrics (perfil físico del cliente)
-- ============================================================
CREATE TABLE IF NOT EXISTS client_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weight_kg NUMERIC(5,2) NOT NULL,
  height_cm NUMERIC(5,2) NOT NULL,
  age INTEGER NOT NULL,
  gender VARCHAR(10) CHECK (gender IN ('male','female')),
  activity_level NUMERIC(3,2) DEFAULT 1.55, -- 1.2 sedentario → 1.9 muy activo
  goal VARCHAR(20) CHECK (goal IN ('lose_fat','gain_muscle','maintain')),
  -- Calculados automáticamente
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
-- TABLA: workouts (rutinas)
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
-- TABLA: workout_days (días de la rutina)
-- ============================================================
CREATE TABLE IF NOT EXISTS workout_days (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL,
  name VARCHAR(100),
  muscle_groups TEXT[]
);

-- ============================================================
-- TABLA: exercises (ejercicios dentro de un día)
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
-- TABLA: one_rm_logs (registro de 1RM)
-- ============================================================
CREATE TABLE IF NOT EXISTS one_rm_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_name VARCHAR(150) NOT NULL,
  weight_kg NUMERIC(6,2) NOT NULL,
  reps INTEGER NOT NULL,
  one_rm NUMERIC(7,2) NOT NULL, -- calculado con Brzycki
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: meal_plans (planes alimenticios)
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
-- TABLA: meal_logs (diario nutricional del cliente)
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
-- TABLA: progress_photos (fotos de progreso)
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
CREATE INDEX IF NOT EXISTS idx_users_gym ON users(gym_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_metrics_user ON client_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_workouts_assigned ON workouts(assigned_to);
CREATE INDEX IF NOT EXISTS idx_meal_logs_user ON meal_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_meal_logs_date ON meal_logs(logged_at);
CREATE INDEX IF NOT EXISTS idx_progress_photos_user ON progress_photos(user_id);

-- ============================================================
-- SUPERADMIN por defecto
-- ============================================================
INSERT INTO users (name, email, password, role)
VALUES (
  'Super Admin',
  'superadmin@gymtrainer.com',
  '$2b$10$rOzJqQZQZQZQZQZQZQZQZuKQZQZQZQZQZQZQZQZQZQZQZQZQZQZQa', -- placeholder, se reemplaza con script
  'superadmin'
) ON CONFLICT (email) DO NOTHING;
