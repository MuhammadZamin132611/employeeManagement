export type AttendanceStatus = 'Present' | 'Late' | 'Half Day' | 'Absent';

export interface AttendanceRecord {
    id: string;
    employeeId: string;
    employeeName: string;
    date: string;       // YYYY-MM-DD
    checkIn: string;    // HH:mm
    checkOut: string;   // HH:mm (empty if not checked out yet)
    status: AttendanceStatus;
    notes?: string;
}