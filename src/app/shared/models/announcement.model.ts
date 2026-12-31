export type AnnouncementPriority = 'High' | 'Normal' | 'Low';

export type AnnouncementCategory =
    | 'General'
    | 'Meeting'
    | 'Holiday'
    | 'Policy'
    | 'Event';

export interface Announcement {
    id: string;
    employeeId: string;
    employeeName: string;
    title: string;
    category: AnnouncementCategory;
    priority: AnnouncementPriority;
    message: string;
    date: string;
    createdAt: string;
}

export interface CurrentUser {
    id: string;
    fullName: string;
    email: string;
    role: 'ADMIN' | 'USER';
}