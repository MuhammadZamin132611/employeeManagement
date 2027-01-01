import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { PortalSettings } from '../shared/models/settings.model';

@Service()
export class SettingsService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + 'settings';

    getSettings(): Observable<PortalSettings> {
        return this.http.get<PortalSettings>(this.apiUrl);
    }

    updateSettings(payload: PortalSettings): Observable<PortalSettings> {
        return this.http.put<PortalSettings>(this.apiUrl, payload);
    }
}
