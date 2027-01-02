export interface PortalSettings {
    companyName: string;
    supportEmail: string;
    workStartTime: string;      // HH:mm
    workEndTime: string;        // HH:mm
    lateThresholdTime: string;  // HH:mm
    maxCasualLeaves: number;
    maxSickLeaves: number;
    maxEarnedLeaves: number;
    allowUserSignup: boolean;
    allowLeaveCancel: boolean;
    autoMarkLate: boolean;
    maintenanceMode: boolean;
}

export interface PortalSettings {
    id: string;
    companyName: string;
    supportEmail: string;
    workStartTime: string;
    workEndTime: string;
    lateThresholdTime: string;
    maxCasualLeaves: number;
    maxSickLeaves: number;
    maxEarnedLeaves: number;
    allowUserSignup: boolean;
    allowLeaveCancel: boolean;
    autoMarkLate: boolean;
    maintenanceMode: boolean;
}