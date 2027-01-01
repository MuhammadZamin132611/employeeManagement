import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { map, Observable } from 'rxjs';
import { Announcement } from '../shared/models/announcement.model';

@Service()
export class AnnouncementService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + 'announcements';

    getAnnouncementsByEmployee(employeeId: string): Observable<Announcement[]> {
        const params = new HttpParams().set('employeeId', employeeId);
        return this.http.get<Announcement[]>(this.apiUrl, { params }).pipe(
            map((items) => items.filter((a) => a.employeeId === employeeId))
        );
    }

    getAllAnnouncements(): Observable<Announcement[]> {
        return this.http.get<Announcement[]>(this.apiUrl);
    }

    createAnnouncement(
        payload: Omit<Announcement, 'id'>
    ): Observable<Announcement> {
        return this.http.post<Announcement>(this.apiUrl, payload);
    }

    deleteAnnouncement(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
