import { Routes } from '@angular/router';
import { authorGuard } from './guards/author.guard';
import { AuthorLayout } from './layout/author-layout';
import { AuthorDashboard } from './pages/author-dashboard/author-dashboard';
import { AdminCreatePost } from '../admin/pages/create-post/admin-create-post';

export const AUTHOR_ROUTES: Routes = [
  {
    path: '',
    component: AuthorLayout,
    canActivate: [authorGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: AuthorDashboard },
      { path: 'create-post', component: AdminCreatePost },
    ],
  },
];
