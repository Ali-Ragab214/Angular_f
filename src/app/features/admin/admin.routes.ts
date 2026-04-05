import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { AdminLayout } from './layout/admin-layout';
import { AdminDashboard } from './pages/dashboard/admin-dashboard';
import { AdminCreatePost } from './pages/create-post/admin-create-post';
import { AdminUsers } from './pages/users/admin-users';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: AdminDashboard },
      { path: 'create-post', component: AdminCreatePost },
      { path: 'users', component: AdminUsers },
    ],
  },
];
