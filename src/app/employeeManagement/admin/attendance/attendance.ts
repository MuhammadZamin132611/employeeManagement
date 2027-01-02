import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MaterialModule } from '../../../shared/material.module';
import { AttendanceService } from '../../../services/attendance-service';
import { NotificationService } from '../../../services/notification-service';
import { DialogService } from '../../../services/dialog-service';
import { CurrentUser } from '../../../shared/models/login.model';
import { AttendanceRecord, AttendanceStatus } from '../../../shared/models/attendance.model';
import { SettingsService } from '../../../services/settings-service';

@Component({
  imports: [CommonModule, MaterialModule],
  selector: 'app-attendance',
  styleUrl: './attendance.css',
  templateUrl: './attendance.html',
})
export class Attendance implements OnInit {
  private attendanceService = inject(AttendanceService);
  private notification = inject(NotificationService);
  private dialogService = inject(DialogService);
  private settingsService = inject(SettingsService);

  currentUser = signal<CurrentUser | null>(this.getStoredUser());
  records = signal<AttendanceRecord[]>([]);
  statusFilter = signal<string>('All');
  searchTerm = signal<string>('');
  loading = signal<boolean>(true);
  autoMarkLate = signal<boolean>(true);
  lateThresholdTime = signal<string>('09:30');

  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  // Show Employee column and Delete action only for ADMIN
  displayedColumns = computed(() =>
    this.isAdmin()
      ? ['employee', 'date', 'checkIn', 'checkOut', 'status', 'actions']
      : ['date', 'checkIn', 'checkOut', 'status']
  );

  todayStr = this.formatDateOnly(new Date());

  // Logged-in user's record for today (used for Check In / Check Out button state)
  todayMyRecord = computed(() => {
    const userId = this.currentUser()?.id;
    if (!userId) return null;
    return (
      this.records().find(
        (r) => r.employeeId === userId && r.date === this.todayStr
      ) ?? null
    );
  });

  // KPI summary counts
  totalCount = computed(() => this.records().length);
  presentCount = computed(
    () => this.records().filter((r) => r.status === 'Present').length
  );
  lateCount = computed(
    () => this.records().filter((r) => r.status === 'Late').length
  );
  absentCount = computed(
    () => this.records().filter((r) => r.status === 'Absent').length
  );

  // Filtered table rows
  filteredRecords = computed(() => {
    const status = this.statusFilter();
    const query = this.searchTerm().trim().toLowerCase();

    return this.records().filter((item) => {
      const matchesStatus = status === 'All' || item.status === status;
      const matchesQuery =
        !query ||
        item.employeeName?.toLowerCase().includes(query) ||
        item.date?.toLowerCase().includes(query) ||
        item.notes?.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.loadSettings();
    this.loadAttendance();
  }

  private loadSettings(): void {
    const orgId = this.currentUser()?.organizationId;
    if (!orgId) {
      this.autoMarkLate.set(true);
      this.lateThresholdTime.set('09:30');
      return;
    }

    this.settingsService.getSettingsByOrgId(orgId).subscribe({
      next: (settings) => {
        this.autoMarkLate.set(settings?.autoMarkLate !== false);
        this.lateThresholdTime.set(settings?.lateThresholdTime || '09:30');
      },
      error: () => {
        this.autoMarkLate.set(true);
        this.lateThresholdTime.set('09:30');
      },
    });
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

  private formatTimeOnly(value: Date): string {
    const hours = String(value.getHours()).padStart(2, '0');
    const minutes = String(value.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  loadAttendance(): void {
    const user = this.currentUser();
    if (!user?.id) {
      this.loading.set(false);
      this.notification.error('User session not found. Please log in again.');
      return;
    }

    this.loading.set(true);
    const request$ = this.isAdmin()
      ? this.attendanceService.getAllAttendance()
      : this.attendanceService.getAttendanceByEmployee(user.id);

    request$.subscribe({
      next: (data) => {
        const sorted = [...data].sort((a, b) => b.date.localeCompare(a.date));
        this.records.set(sorted);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load attendance:', err);
        this.notification.error('Failed to load attendance records.');
        this.loading.set(false);
      },
    });
  }

  onCheckIn(): void {
    const user = this.currentUser();
    if (!user?.id) return;

    if (this.todayMyRecord()) {
      this.notification.error('You have already checked in today.');
      return;
    }

    const now = new Date();
    const currentTime = this.formatTimeOnly(now);

    let status: AttendanceStatus = 'Present';
    let notes = 'On time';

    // Only flag as Late when admin has enabled autoMarkLate
    if (this.autoMarkLate()) {
      const cutoff = this.lateThresholdTime(); // e.g. "09:30"
      const isLate = currentTime > cutoff;
      if (isLate) {
        status = 'Late';
        notes = `Checked in after ${cutoff}`;
      }
    }

    const payload: Omit<AttendanceRecord, 'id'> = {
      employeeId: user.id,
      employeeName: user.fullName,
      date: this.todayStr,
      checkIn: currentTime,
      checkOut: '',
      status,
      notes,
    };

    this.attendanceService.checkIn(payload).subscribe({
      next: (created) => {
        this.records.update((list) => [created, ...list]);
        this.notification.success(`Checked in at ${currentTime} (${status}).`);
      },
      error: () => {
        this.notification.error('Failed to check in.');
      },
    });
  }

  onCheckOut(): void {
    const record = this.todayMyRecord();
    if (!record || record.checkOut) return;

    const currentTime = this.formatTimeOnly(new Date());
    this.attendanceService.checkOut(record.id, currentTime).subscribe({
      next: () => {
        this.records.update((list) =>
          list.map((item) =>
            item.id === record.id ? { ...item, checkOut: currentTime } : item
          )
        );
        this.notification.success(`Checked out at ${currentTime}.`);
      },
      error: () => {
        this.notification.error('Failed to check out.');
      },
    });
  }

  onDelete(record: AttendanceRecord): void {
    if (!this.isAdmin()) return;

    this.dialogService
      .openConfirmation(
        'Delete Attendance Record?',
        `Delete ${record.employeeName}'s attendance entry for ${record.date}?`,
        'Delete',
        'Cancel',
        'danger'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        this.attendanceService.deleteAttendance(record.id).subscribe({
          next: () => {
            this.records.update((list) =>
              list.filter((item) => item.id !== record.id)
            );
            this.notification.success('Attendance record deleted.');
          },
          error: () => {
            this.notification.error('Failed to delete attendance record.');
          },
        });
      });
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  setStatusFilter(status: string): void {
    this.statusFilter.set(status);
  }

  getInitial(name: string): string {
    return (name || 'U').charAt(0).toUpperCase();
  }
}