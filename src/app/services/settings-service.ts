import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { map, Observable } from 'rxjs';
import { PortalSettings } from '../shared/models/settings.model';

@Service()
export class SettingsService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + 'settings';

    getSettings(): Observable<PortalSettings> {
        return this.http.get<PortalSettings>(this.apiUrl);
    }

    getAllOrganizations(): Observable<PortalSettings[]> {
        return this.http.get<PortalSettings[]>(this.apiUrl);
    }

    getSettingsByOrgId(orgId: string): Observable<PortalSettings> {
        return this.http.get<PortalSettings>(`${this.apiUrl}/${orgId}`);
    }

    getSettingsByCompanyName(companyName: string): Observable<PortalSettings | null> {
        const params = new HttpParams().set('companyName', companyName);
        return this.http.get<PortalSettings[]>(this.apiUrl, { params }).pipe(
            map((list) =>
                list.find(
                    (org) => org.companyName.toLowerCase() === companyName.trim().toLowerCase()
                ) ?? null
            )
        );
    }

    updateSettings(orgId: string, payload: PortalSettings): Observable<PortalSettings> {
        return this.http.put<PortalSettings>(`${this.apiUrl}/${orgId}`, payload);
    }

    createOrganization(payload: PortalSettings): Observable<PortalSettings> {
        return this.http.post<PortalSettings>(this.apiUrl, payload);
    }
}
