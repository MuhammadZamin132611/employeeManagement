export interface employeeLogin {
    fullName?: string;
    companyName?: string;
    email?: string;
    password?: string;
    role?: 'USER' | 'ADMIN';
    acceptTerms?: boolean;
}

export interface employee {
    id?: string;
    fullName?: string;
    companyName?: string;
    email?: string;
    role?: string;
    joinDate?: string;
}