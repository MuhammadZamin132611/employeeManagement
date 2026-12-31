export interface CurrentUser {
    id: string;
    fullName: string;
    email: string;
    role: 'ADMIN' | 'USER';
}

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export type LeaveType =
    | 'Casual Leave'
    | 'Sick Leave'
    | 'Earned Leave'
    | 'Unpaid Leave';

export interface LeaveRequest {
    id: string;
    employeeId: string;
    employeeName: string;
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
    status: LeaveStatus;
    appliedOn: string;
}