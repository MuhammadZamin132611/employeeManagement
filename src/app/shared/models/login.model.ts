export interface employeeLogin {
    fullName?: string;
    companyName?: string;
    email?: string;
    password?: string;
    role?: 'USER' | 'ADMIN';
    acceptTerms?: boolean;
    active: boolean;
}

export interface employee {
    id?: string;
    fullName?: string;
    companyName?: string;
    email?: string;
    role?: string;
    joinDate?: string;
}

export interface NavItem {
    label: string;
    route: string;
    icon: string;
    roles: ('ADMIN' | 'USER')[];
}

export interface CurrentUser {
    id?: string;
    fullName: string;
    companyName?: string;
    email: string;
    role: 'ADMIN' | 'USER';
}

export interface MenuItem {
    label: string;
    route: string;
    icon: string;
    roles: ('ADMIN' | 'USER')[];
    section: 'Main' | 'Management' | 'Personal' | 'System';
    badge?: string;
}


export interface MenuGroup {
    title: string;
    items: MenuItem[];
}

export const SIDE_MENU_ITEMS: MenuItem[] = [
    // Main
    {
        label: 'Dashboard',
        route: '/user-dashboard',
        icon: 'dashboard',
        roles: ['USER'],
        section: 'Main',
    },
    {
        label: 'Admin Dashboard',
        route: '/admin-dashboard',
        icon: 'admin_panel_settings',
        roles: ['ADMIN'],
        section: 'Main',
    },

    // Management (Admin only)
    {
        label: 'Employees',
        route: '/employees',
        icon: 'groups',
        roles: ['ADMIN'],
        section: 'Management',
    },
    {
        label: 'Leave Approvals',
        route: '/leave-approvals',
        icon: 'event_available',
        roles: ['ADMIN'],
        section: 'Management',
        badge: 'New',
    },
    {
        label: 'Attendance',
        route: '/attendance',
        icon: 'fact_check',
        roles: ['ADMIN'],
        section: 'Management',
    },
    {
        label: 'Reports & Analytics',
        route: '/reports',
        icon: 'bar_chart',
        roles: ['ADMIN'],
        section: 'Management',
    },

    // Personal (Both USER and ADMIN)
    {
        label: 'My Leaves',
        route: '/my-leaves',
        icon: 'calendar_month',
        roles: ['USER', 'ADMIN'],
        section: 'Personal',
    },
    {
        label: 'Announcements',
        route: '/announcements',
        icon: 'campaign',
        roles: ['USER', 'ADMIN'],
        section: 'Personal',
    },
    {
        label: 'My Profile',
        route: '/profile',
        icon: 'account_circle',
        roles: ['USER', 'ADMIN'],
        section: 'Personal',
    },

    // System (Admin only)
    {
        label: 'Settings',
        route: '/settings',
        icon: 'settings',
        roles: ['ADMIN'],
        section: 'System',
    },
];