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

export interface Employee {
    id: string;
    fullName: string;
    companyName: string;
    email: string;
    password?: string;
    role: 'ADMIN' | 'USER' | string;
    acceptTerms?: boolean;
    isActive?: boolean;
}

export interface NavItem {
    label: string;
    route: string;
    icon: string;
    roles: ('ADMIN' | 'USER')[];
}

export interface CurrentUser {
    id?: string;
    organizationId?: string;
    fullName: string;
    companyName?: string;
    email: string;
    role: 'ADMIN' | 'USER';
    isActive?: boolean;
    avatarUrl?: string;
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
        route: '/user',
        icon: 'dashboard',
        roles: ['USER'],
        section: 'Main',
    },
    {
        label: 'Admin Dashboard',
        route: '/admin',
        icon: 'admin_panel_settings',
        roles: ['ADMIN'],
        section: 'Main',
    },

    // Management (Admin only)
    {
        label: 'Employees',
        route: '/admin/employees',
        icon: 'groups',
        roles: ['ADMIN'],
        section: 'Management',
    },
    {
        label: 'Leave Approvals',
        route: '/admin/leave-approvals',
        icon: 'event_available',
        roles: ['ADMIN'],
        section: 'Management',
        badge: 'New',
    },
    {
        label: 'Attendance',
        route: '/admin/attendance',
        icon: 'fact_check',
        roles: ['ADMIN'],
        section: 'Management',
    },
    {
        label: 'Reports & Analytics',
        route: '/admin/reports',
        icon: 'bar_chart',
        roles: ['ADMIN'],
        section: 'Management',
    },

    // Personal (Both USER and ADMIN)
    {
        label: 'My Leaves',
        route: '/admin/my-leaves',
        icon: 'calendar_month',
        roles: ['ADMIN'],
        section: 'Personal',
    },
    {
        label: 'My Leaves',
        route: '/user/my-leaves',
        icon: 'calendar_month',
        roles: ['USER'],
        section: 'Personal',
    },
    {
        label: 'Announcements',
        route: '/admin/announcements',
        icon: 'campaign',
        roles: ['ADMIN'],
        section: 'Personal',
    },
    {
        label: 'Announcements',
        route: '/user/announcements',
        icon: 'campaign',
        roles: ['USER'],
        section: 'Personal',
    },
    {
        label: 'My Profile',
        route: '/admin/profile',
        icon: 'account_circle',
        roles: ['ADMIN'],
        section: 'Personal',
    },
    {
        label: 'My Profile',
        route: '/user/profile',
        icon: 'account_circle',
        roles: ['USER'],
        section: 'Personal',
    },

    // System (Admin only)
    {
        label: 'Settings',
        route: '/admin/settings',
        icon: 'settings',
        roles: ['ADMIN'],
        section: 'System',
    },
];

export interface ConfirmDialogData {
    title: string;
    message: string;
    confirmText?: string
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info'
}