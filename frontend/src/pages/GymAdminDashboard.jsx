import React from 'react';
import { LayoutDashboard, Users, Dumbbell, Utensils, Calculator } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import GymHome from '../components/gym/GymHome.jsx';
import GymClients from '../components/gym/GymClients.jsx';
import GymWorkouts from '../components/gym/GymWorkouts.jsx';
import GymMealPlans from '../components/gym/GymMealPlans.jsx';

const navItems = [
  { id: 'home',      label: 'Panel',          icon: LayoutDashboard, component: GymHome },
  { id: 'clients',   label: 'Clientes',        icon: Users,           component: GymClients },
  { id: 'workouts',  label: 'Rutinas',         icon: Dumbbell,        component: GymWorkouts },
  { id: 'nutrition', label: 'Planes Nutric.',  icon: Utensils,        component: GymMealPlans },
];

export default function GymAdminDashboard() {
  return <Layout navItems={navItems} title="Gimnasio" />;
}
