import { Component, computed, inject, signal } from '@angular/core';
import { MaterialModule } from '../../../shared/material.module';
import { EmployeeService } from '../../../services/employee-service';
import { NotificationService } from '../../../services/notification-service';
import { Employee } from '../../../shared/models/login.model';
import { DialogService } from '../../../services/dialog-service';

@Component({
  imports: [MaterialModule],
  selector: 'app-employees',
  styleUrl: './employees.css',
  templateUrl: './employees.html',
})
export class Employees {
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);
  private dialogService = inject(DialogService);

  employees = signal<Employee[]>([]);
  searchTerm = signal<string>('');
  loading = signal<boolean>(true);

  // Store the logged-in user's ID
  currentUserId = signal<string | null>(this.getLoggedInUserId());

  displayedColumns = ['employee', 'companyName', 'role', 'status', 'actions'];

  filteredEmployees = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const list = this.employees();
    if (!query) return list;

    return list.filter(
      (emp) =>
        emp.fullName?.toLowerCase().includes(query) ||
        emp.email?.toLowerCase().includes(query) ||
        emp.companyName?.toLowerCase().includes(query) ||
        emp.role?.toLowerCase().includes(query)
    );
  });

  totalCount = computed(() => this.employees().length);
  activeCount = computed(
    () => this.employees().filter((e) => e.isActive !== false).length
  );

  ngOnInit(): void {
    this.loadEmployees();
  }

  private getLoggedInUserId(): string | null {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
      return JSON.parse(raw)?.id ?? null;
    } catch {
      return null;
    }
  }

  // Check if a row belongs to the currently logged-in admin
  isCurrentUser(emp: Employee): boolean {
    return !!this.currentUserId() && emp.id === this.currentUserId();
  }

  loadEmployees(): void {
    this.loading.set(true);
    this.employeeService.getAllEmployee().subscribe({
      next: (data) => {
        const normalized = data.map((emp) => ({
          ...emp,
          isActive: emp.isActive ?? true,
        }));
        this.employees.set(normalized);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load employees:', err);
        this.notification.error('Failed to load employees from server.');
        this.loading.set(false);
      },
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  onToggleActive(emp: Employee, checked: boolean): void {
    if (this.isCurrentUser(emp)) {
      this.notification.error('You cannot deactivate your own account.');
      return;
    }

    this.employeeService.toggleStatus(emp.id, checked).subscribe({
      next: () => {
        this.employees.update((list) =>
          list.map((item) =>
            item.id === emp.id ? { ...item, isActive: checked } : item
          )
        );
        this.notification.success(
          `${emp.fullName} marked as ${checked ? 'Active' : 'Inactive'}.`
        );
      },
      error: () => {
        this.notification.error('Failed to update status.');
      },
    });
  }

  onDelete(emp: Employee): void {
    if (this.isCurrentUser(emp)) {
      this.notification.error('You cannot delete your own account.');
      return;
    }

    this.dialogService
      .openConfirmation(
        'Delete User?',
        `Are you sure you want to delete user "${emp.fullName}"? This action cannot be undone.`,
        'Delete',
        'Cancel',
        'danger'
      )
      .subscribe((response: any) => {
        if (response) {
          this.employeeService.deleteEmployee(emp.id).subscribe({
            next: () => {
              this.employees.update((list) =>
                list.filter((item) => item.id !== emp.id)
              );
              this.notification.success(`${emp.fullName} deleted successfully.`);
            },
            error: () => {
              this.notification.error('Failed to delete employee.');
            },
          });
        }
      });
  }

  getInitial(name: string): string {
    return (name || 'U').charAt(0).toUpperCase();
  }
}