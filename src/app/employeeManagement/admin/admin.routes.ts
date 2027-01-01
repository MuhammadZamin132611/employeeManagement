import { Routes } from '@angular/router';
import { authGuard } from '../../shared/guards/auth-guard';

export const adminRoutes: Routes = [
    {
        path: '',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./admin-layout/admin-layout').then((m) => m.AdminLayout),
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./admin-dashboard/admin-dashboard').then(
                        (m) => m.AdminDashboard
                    ),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'employees',
                loadComponent: () =>
                    import('./employees/employees').then((m) => m.Employees),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'my-leaves',
                loadComponent: () =>
                    import('../comonComponents/my-leaves/my-leaves').then(
                        (m) => m.MyLeaves
                    ),
                data: { expectedRole: ['USER', 'ADMIN'] },
            },
            {
                path: 'announcements',
                loadComponent: () =>
                    import('../comonComponents/announcements/announcements').then(
                        (m) => m.Announcements
                    ),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'profile',
                loadComponent: () =>
                    import('../comonComponents/my-profile/my-profile').then(
                        (m) => m.MyProfile
                    ),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'leave-approvals',
                loadComponent: () =>
                    import('../admin/leaves/leaves').then(
                        (m) => m.Leaves
                    ),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'attendance',
                loadComponent: () =>
                    import('../admin/attendance/attendance').then(
                        (m) => m.Attendance
                    ),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'reports',
                loadComponent: () =>
                    import('./reports/reports').then((m) => m.Reports),
                data: { expectedRole: ['ADMIN'] },
            },
            {
                path: 'settings',
                loadComponent: () =>
                    import('./settings/settings').then((m) => m.Settings),
                data: { expectedRole: ['ADMIN'] },
            }
        ],
    },
    { path: '**', redirectTo: '' },
];