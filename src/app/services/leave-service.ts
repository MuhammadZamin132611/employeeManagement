import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { LeaveRequest, LeaveStatus } from '../shared/models/leaves.model';
import { map, Observable } from 'rxjs';

@Service()
export class LeaveService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + 'leaves';

    getLeavesByEmployee(employeeId: string): Observable<LeaveRequest[]> {
        const params = new HttpParams().set('employeeId', employeeId);
        return this.http.get<LeaveRequest[]>(this.apiUrl, { params }).pipe(
            // Extra client-side safety check in case of json-server query quirks
            map((leaves) => leaves.filter((l) => l.employeeId === employeeId))
        );
    }

    applyLeave(payload: Omit<LeaveRequest, 'id'>): Observable<LeaveRequest> {
        return this.http.post<LeaveRequest>(this.apiUrl, payload);
    }

    deleteLeave(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getAllLeaves(): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(this.apiUrl);
    }

    // Admin: approve or reject a leave request
    updateLeaveStatus(id: string, status: LeaveStatus): Observable<LeaveRequest> {
        return this.http.patch<LeaveRequest>(`${this.apiUrl}/${id}`, { status });
    }
}
