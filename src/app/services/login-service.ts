import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { employee, employeeLogin } from '../shared/models/login.model';
import { map, Observable } from 'rxjs';

@Service()
export class LoginService {
    private apiUrl = environment.apiUrl;
    private http = inject(HttpClient);

    createEmployee(data: employeeLogin) {
        return this.http.post(this.apiUrl + 'employee', data);
    }

    updateEmployee(id: string, data: employee) {
        return this.http.put(this.apiUrl + `employee/${id}`, data);
    }

    getEmployee() {
        return this.http.get(this.apiUrl + `employee`);
    }

    getEmployeeById(id: string) {
        return this.http.get(this.apiUrl + `employee/${id}`);
    }

    deleteEmployeeById(id: string) {
        return this.http.delete(this.apiUrl + `employee/${id}`);
    }

    login(email: string, password: string): Observable<employeeLogin | null> {
        return this.http.get<employeeLogin[]>(this.apiUrl + 'employee').pipe(
            map(users => {
                const normalizedEmail = email.trim().toLowerCase();
                return (
                    users.find(
                        u =>
                            u.email?.trim().toLowerCase() === normalizedEmail &&
                            String(u.password) === String(password)
                    ) ?? null
                );
            })
        );
    }

}
