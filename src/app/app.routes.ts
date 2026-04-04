import { Routes } from '@angular/router';
import { AUTH_ROUTES } from './features/auth/auth.routes';
import { Home } from './features/blog/pages/home/home';
import { PostDetails } from './features/blog/pages/post-details/post-details';
export const routes: Routes = [
  {
    path: '',
    component: Home,
    pathMatch: 'full',
  },
  {
    path: 'auth',
    children: AUTH_ROUTES,
  },
  {
    path: 'post/:slug',
    component: PostDetails,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
