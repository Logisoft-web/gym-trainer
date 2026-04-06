import React from 'react';
import { LayoutDashboard, Building2, Users } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import SuperHome from '../components/superadmin/SuperHome.jsx';
import SuperGyms from '../components/superadmin/SuperGyms.jsx';
import SuperUsers from '../components/superadmin/SuperUsers.jsx';

const navItems = [
  { id: 'home',  label: 'Panel Global', icon: LayoutDashboard, component: SuperHome },
  { id: 'gyms',  label: 'Gimnasios',    icon: Building2,       component: SuperGyms },
  { id: 'users', label: 'Usuarios',     icon: Users,           component: SuperUsers },
];

export default function SuperAdminDashboard() {
  return <Layout navItems={navItems} title="Super Admin" />;
}
