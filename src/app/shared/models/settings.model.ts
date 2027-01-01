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