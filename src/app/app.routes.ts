import { Routes } from '@angular/router';
import { authGuard } from './shared/guards/auth-guard';

export const routes: Routes = [
    {
        path: '',
        loadChildren: () => import('../app/authentication/auth.routes').then(m => m.AuthRoutes)
    },
    {
        path: 'user',
        loadChildren: () => import('../app/employeeManagement/employee/employee.routes').then(m => m.employeeRoutes),
        canActivate: [authGuard],
        data: { expectedRole: ['USER'] }
    },
    {
        path: 'admin',
        loadChildren: () => import('../app/employeeManagement/admin/admin.routes').then(m => m.adminRoutes),
        canActivate: [authGuard],
        data: { expectedRole: ['ADMIN'] }
    },
    { path: '**', redirectTo: '', pathMatch: 'full' }
];
