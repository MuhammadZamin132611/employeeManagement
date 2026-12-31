import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { Employee } from '../shared/models/login.model';

@Service()
export class EmployeeService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + 'employee';

    getAllEmployee(): Observable<Employee[]> {
        return this.http.get<Employee[]>(this.apiUrl);
    }

    getEmployeeById(id: string): Observable<Employee> {
        return this.http.get<Employee>(`${this.apiUrl}/${id}`)
    }

    toggleStatus(id: string, isActive: boolean): Observable<Employee> {
        return this.http.patch<Employee>(`${this.apiUrl}/${id}`, { isActive });
    }

    updateEmployee(id: string, user: Employee): Observable<Employee> {
        return this.http.put<Employee>(`${this.apiUrl}/${id}`, user);
    }

    deleteEmployee(id: string) {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }

    updateProfile(id: string, payload: Partial<Employee>): Observable<Employee> {
        return this.http.patch<Employee>(`${this.apiUrl}/${id}`, payload);
    }
}
