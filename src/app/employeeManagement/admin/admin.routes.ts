import { Routes } from '@angular/router';
import { AdminLayout } from './admin-layout/admin-layout';
import { authGuard } from '../../shared/guards/auth-guard';

export const adminRoutes: Routes = [
    {
        path: '', component: AdminLayout,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./admin-dashboard/admin-dashboard').then(
                        m => m.AdminDashboard
                    ),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'employees',
                loadComponent: () =>
                    import('./employees/employees').then(
                        m => m.Employees
                    ),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'my-leaves',
                loadComponent: () =>
                    import('../comonComponents/my-leaves/my-leaves')
                        .then((m) => m.MyLeaves),
                data: { expectedRole: ['USER', 'ADMIN'] },
            }
        ]
    },
    { path: '**', redirectTo: '' },
];
