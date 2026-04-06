import React from 'react';
import { LayoutDashboard, Dumbbell, Utensils, Camera, Calculator, TrendingUp } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import ClientHome from '../components/client/ClientHome.jsx';
import ClientWorkouts from '../components/client/ClientWorkouts.jsx';
import ClientNutrition from '../components/client/ClientNutrition.jsx';
import ClientProgress from '../components/client/ClientProgress.jsx';
import ClientMetricsForm from '../components/client/ClientMetricsForm.jsx';

const navItems = [
  { id: 'home',     label: 'Mi Dashboard',   icon: LayoutDashboard, component: ClientHome },
  { id: 'workouts', label: 'Mis Rutinas',     icon: Dumbbell,        component: ClientWorkouts },
  { id: 'nutrition',label: 'Nutrición',       icon: Utensils,        component: ClientNutrition },
  { id: 'progress', label: 'Progreso',        icon: Camera,          component: ClientProgress },
  { id: 'metrics',  label: 'Mis Métricas',    icon: Calculator,      component: ClientMetricsForm },
];

export default function ClientDashboard() {
  return <Layout navItems={navItems} title="Cliente" />;
}
