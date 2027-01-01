import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MaterialModule } from '../../../shared/material.module';
import { EmployeeService } from '../../../services/employee-service';
import { LeaveService } from '../../../services/leave-service';
import { AttendanceService } from '../../../services/attendance-service';
import { AnnouncementService } from '../../../services/announcement-service';
import { SettingsService } from '../../../services/settings-service';
import { NotificationService } from '../../../services/notification-service';
import { DialogService } from '../../../services/dialog-service';
import { Announcement, CurrentUser } from '../../../shared/models/announcement.model';
import { Employee } from '../../../shared/models/login.model';
import { LeaveRequest, LeaveStatus } from '../../../shared/models/leaves.model';
import { AttendanceRecord } from '../../../shared/models/attendance.model';
import { PortalSettings } from '../../../shared/models/settings.model';
import { forkJoin } from 'rxjs';

@Component({
  imports: [CommonModule, RouterLink, MaterialModule],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.css',
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard {
  private employeeService = inject(EmployeeService);
  private leaveService = inject(LeaveService);
  private attendanceService = inject(AttendanceService);
  private announcementService = inject(AnnouncementService);
  private settingsService = inject(SettingsService);
  private notification = inject(NotificationService);
  private dialogService = inject(DialogService);

  currentUser = signal<CurrentUser | null>(this.getStoredUser());
  employees = signal<Employee[]>([]);
  leaves = signal<LeaveRequest[]>([]);
  attendance = signal<AttendanceRecord[]>([]);
  announcements = signal<Announcement[]>([]);
  settings = signal<PortalSettings | null>(null);
  loading = signal<boolean>(true);

  today = new Date();
  todayStr = this.formatDateOnly(this.today);

  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  // --- Employee KPIs ---
  totalEmployees = computed(() => this.employees().length);
  activeEmployees = computed(
    () => this.employees().filter((e) => e.isActive !== false).length
  );
  adminCount = computed(
    () => this.employees().filter((e) => e.role === 'ADMIN').length
  );
  userCount = computed(
    () => this.employees().filter((e) => e.role === 'USER').length
  );

  // --- Leave KPIs ---
  pendingLeaves = computed(() =>
    this.leaves()
      .filter((l) => l.status === 'Pending')
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn))
  );
  pendingLeaveCount = computed(() => this.pendingLeaves().length);
  approvedLeaveCount = computed(
    () => this.leaves().filter((l) => l.status === 'Approved').length
  );

  // --- Attendance KPIs ---
  todayAttendance = computed(() =>
    this.attendance().filter((a) => a.date === this.todayStr)
  );
  todayPresentCount = computed(
    () =>
      this.todayAttendance().filter(
        (a) => a.status === 'Present' || a.status === 'Late'
      ).length
  );
  todayLateCount = computed(
    () => this.todayAttendance().filter((a) => a.status === 'Late').length
  );

  // --- Announcements ---
  totalAnnouncements = computed(() => this.announcements().length);
  highPriorityCount = computed(
    () => this.announcements().filter((a) => a.priority === 'High').length
  );
  recentAnnouncements = computed(() =>
    [...this.announcements()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4)
  );

  // --- Quick Portal Controls ---
  maintenanceMode = computed(() => this.settings()?.maintenanceMode === true);
  allowUserSignup = computed(() => this.settings()?.allowUserSignup !== false);
  allowLeaveCancel = computed(() => this.settings()?.allowLeaveCancel !== false);
  autoMarkLate = computed(() => this.settings()?.autoMarkLate !== false);

  userInitial = computed(() =>
    (this.currentUser()?.fullName || 'A').charAt(0).toUpperCase()
  );

  ngOnInit(): void {
    this.loadDashboard();
  }

  private getStoredUser(): CurrentUser | null {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  }

  private formatDateOnly(value: Date): string {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  loadDashboard(): void {
    this.loading.set(true);
    forkJoin({
      employees: this.employeeService.getAllEmployee(),
      leaves: this.leaveService.getAllLeaves(),
      attendance: this.attendanceService.getAllAttendance(),
      announcements: this.announcementService.getAllAnnouncements(),
      settings: this.settingsService.getSettings(),
    }).subscribe({
      next: ({ employees, leaves, attendance, announcements, settings }) => {
        this.employees.set(
          employees.map((e) => ({ ...e, isActive: e.isActive ?? true }))
        );
        this.leaves.set(leaves);
        this.attendance.set(attendance);
        this.announcements.set(announcements);
        this.settings.set(settings);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load portal admin dashboard:', err);
        this.notification.error('Failed to load portal admin dashboard data.');
        this.loading.set(false);
      },
    });
  }

  quickUpdateLeave(leave: LeaveRequest, status: LeaveStatus): void {
    const isApprove = status === 'Approved';
    this.dialogService
      .openConfirmation(
        isApprove ? 'Approve Leave?' : 'Reject Leave?',
        `Mark ${leave.employeeName}'s ${leave.leaveType} as ${status}?`,
        isApprove ? 'Approve' : 'Reject',
        'Cancel',
        isApprove ? 'info' : 'warning'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        this.leaveService.updateLeaveStatus(leave.id, status).subscribe({
          next: () => {
            this.leaves.update((list) =>
              list.map((item) =>
                item.id === leave.id ? { ...item, status } : item
              )
            );
            this.notification.success(
              `${leave.employeeName}'s leave marked as ${status}.`
            );
          },
          error: () => {
            this.notification.error('Failed to update leave status.');
          },
        });
      });
  }

  getInitial(name: string): string {
    return (name || 'U').charAt(0).toUpperCase();
  }
}
