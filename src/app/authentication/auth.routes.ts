import { Routes } from '@angular/router';
import { guestGuard } from '../shared/guards/guest-guard';

export const AuthRoutes: Routes = [
    {
        path: '',
        canActivate: [guestGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./landing/landing').then(m => m.Landing),
            },
            {
                path: 'login',
                loadComponent: () => import('./login/login').then(m => m.Login),
            },
            {
                path: 'signup',
                loadComponent: () => import('./signup/signup').then(m => m.Signup),
            },
        ],
    },
];