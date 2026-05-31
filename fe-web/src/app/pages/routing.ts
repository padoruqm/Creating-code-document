import { Routes } from '@angular/router';
import { AuthGuard } from '../modules/auth/auth.guard';

const Routing: Routes = [
  {
    path: 'home-chat',
    loadChildren: () => import('./home-chat/home-chat.module').then((m) => m.HomeChatModule),
  },
  { 
    canActivate: [ AuthGuard ],
    path: 'dashboard',
    loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
  },
  {
    canActivate: [ AuthGuard ],
    path: 'manage',
    loadChildren: () => import('./manage/manage.module').then((m) => m.ManageModule),
  },
  {
    path: 'settings',
    loadChildren: () => import('./settings/settings.module').then((m) => m.SettingsModule),
  },
  {
    path: '',
    redirectTo: '/home-chat',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'error/404',
  },
];

export { Routing };
