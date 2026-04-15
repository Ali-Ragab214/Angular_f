import { Routes } from '@angular/router';
import { AUTH_ROUTES } from './features/auth/auth.routes';
import { Home } from './features/blog/pages/home/home';
import { PostDetails } from './features/blog/pages/post-details/post-details';
import { PlansPage } from './features/subscription/pages/plans/plans-page';
import { PaymentResult } from './features/subscription/pages/payment-result/payment-result';
import { Wishlist } from './features/blog/pages/wishlist/wishlist';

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
    path: 'plans',
    component: PlansPage,
  },
  {
    path: 'payment-result',
    component: PaymentResult,
  },
  {
    path: 'wishlist',
    component: Wishlist,
  },
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'author',
    loadChildren: () => import('./features/author/author.routes').then((m) => m.AUTHOR_ROUTES),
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
