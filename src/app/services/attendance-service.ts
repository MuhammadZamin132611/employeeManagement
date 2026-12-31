import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { AttendanceRecord } from '../shared/models/attendance.model';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + 'attendance';

    // Admin: fetch all employees' attendance
    getAllAttendance(): Observable<AttendanceRecord[]> {
        return this.http.get<AttendanceRecord[]>(this.apiUrl);
    }

    // User: fetch only their own attendance
    getAttendanceByEmployee(employeeId: string): Observable<AttendanceRecord[]> {
        const params = new HttpParams().set('employeeId', employeeId);
        return this.http.get<AttendanceRecord[]>(this.apiUrl, { params }).pipe(
            map((records) => records.filter((r) => r.employeeId === employeeId))
        );
    }

    checkIn(payload: Omit<AttendanceRecord, 'id'>): Observable<AttendanceRecord> {
        return this.http.post<AttendanceRecord>(this.apiUrl, payload);
    }

    checkOut(id: string, checkOutTime: string): Observable<AttendanceRecord> {
        return this.http.patch<AttendanceRecord>(`${this.apiUrl}/${id}`, {
            checkOut: checkOutTime,
        });
    }

    deleteAttendance(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}