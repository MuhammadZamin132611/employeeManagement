import { Routes } from '@angular/router';
import { Landing } from './landing/landing';

export const AuthRoutes: Routes = [
    { path: '', component: Landing },
    {
        path: 'login',
        loadComponent: () => import('./login/login').then(m => m.Login)
    },
    {
        path: 'signup',
        loadComponent: () => import('./signup/signup').then(m => m.Signup)
    },
];
