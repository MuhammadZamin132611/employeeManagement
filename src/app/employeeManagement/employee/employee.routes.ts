import { Routes } from '@angular/router';
import { EmployeeLayout } from './employee-layout/employee-layout';
import { authGuard } from '../../shared/guards/auth-guard';

export const employeeRoutes: Routes = [
    {
        path: '', component: EmployeeLayout,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./employee-dashboard/employee-dashboard').then(
                        m => m.EmployeeDashboard
                    ),
                data: { expectedRole: ['USER'] },
            },
            {
                path: 'my-leaves',
                loadComponent: () =>
                    import('../comonComponents/my-leaves/my-leaves')
                        .then((m) => m.MyLeaves),
                data: { expectedRole: ['USER'] },
            },
            {
                path: 'announcements',
                loadComponent: () =>
                    import('../comonComponents/announcements/announcements').then(
                        (m) => m.Announcements
                    ),
                data: { expectedRole: ['USER'] },
            },
            {
                path: 'profile',
                loadComponent: () =>
                    import('../comonComponents/my-profile/my-profile').then(
                        (m) => m.MyProfile
                    ),
                data: { expectedRole: ['USER'] },
            }
        ]
    },
    { path: '**', redirectTo: '' },
];
