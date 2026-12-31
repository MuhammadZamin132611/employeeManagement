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

  employees = signal<Employee[]>([]);
  searchTerm = signal<string>('');
  loading = signal<boolean>(true);

  private dialogService = inject(DialogService);

  displayedColumns = ['employee', 'companyName', 'role', 'status', 'actions'];

  // Dynamically filter table rows based on search input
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

  // Summary counts for top mini-stats
  totalCount = computed(() => this.employees().length);
  activeCount = computed(
    () => this.employees().filter((e) => e.isActive !== false).length
  );

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading.set(true);
    this.employeeService.getAllEmployee().subscribe({
      next: (data) => {
        // Default undefined isActive to true for existing JSON records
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
    this.employeeService.toggleStatus(emp.id, checked).subscribe({
      next: () => {
        this.employees.update((list) =>
          list.map((item) =>
            item.id === emp.id ? { ...item, isActive: checked } : item
          )
        );
        this.notification.success(`${emp.fullName} marked as ${checked ? 'Active' : 'Inactive'}.`);
      },
      error: () => {
        this.notification.error('Failed to update status.');
      },
    });
  }

  onDelete(emp: Employee): void {
    // const confirmed = window.confirm(
    //   `Are you sure you want to delete ${emp.fullName}?`
    // );
    // if (!confirmed) return;

    this.dialogService.openConfirmation(
      'Delete User?',
      `Are you sure you want to delete user "${emp.fullName}"? This action cannot be undone.`,
      'Delete',
      'Cancel',
      'danger'
    ).subscribe((response: any) => {
      if (response) {
        this.employeeService.deleteEmployee(emp.id).subscribe({
          next: () => {
            this.employees.update((list) =>
              list.filter((item) => item.id !== emp.id)
            );
            this.notification.success(`${emp.fullName} deleted successfully.`);
          },
          error: () => {
            this.notification.error(`Failed to delete employee.`);
          },
        });
      }
    });


  }

  getInitial(name: string): string {
    return (name || 'U').charAt(0).toUpperCase();
  }
}
