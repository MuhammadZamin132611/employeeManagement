import { Routes } from '@angular/router';
import { Landing } from './landing/landing';
import { guestGuard } from '../shared/guards/guest-guard';
import { authGuard } from '../shared/guards/auth-guard';

export const AuthRoutes: Routes = [
    {
        path: '', component: Landing,
        canActivate: [guestGuard]
    },
    {
        path: 'login',
        loadComponent: () => import('./login/login').then(m => m.Login),
        canActivate: [guestGuard]
    },
    {
        path: 'signup',
        loadComponent: () => import('./signup/signup').then(m => m.Signup),
        canActivate: [guestGuard]
    },
    {
        path: 'user-dashboard',
        loadChildren: () => import('../employeeManagement/employee/employee.routes').then(m => m.employeeRoutes),
        canActivate: [authGuard],
        data: { expectedRole: ['USER'] }
    },
    {
        path: 'admin-dashboard',
        loadChildren: () => import('../employeeManagement/admin/admin.routes').then(m => m.adminRoutes),
        canActivate: [authGuard],
        data: { expectedRole: ['ADMIN'] }
    },

];
