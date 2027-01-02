import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LeaveService } from '../../../services/leave-service';
import { NotificationService } from '../../../services/notification-service';
import { DialogService } from '../../../services/dialog-service';
import { CurrentUser } from '../../../shared/models/login.model';
import { LeaveRequest, LeaveType } from '../../../shared/models/leaves.model';
import { MaterialModule } from '../../../shared/material.module';
import { DatePipe } from '@angular/common';
import { SettingsService } from '../../../services/settings-service';

@Component({
  imports: [ReactiveFormsModule, MaterialModule, DatePipe],
  selector: 'app-my-leaves',
  styleUrl: './my-leaves.css',
  templateUrl: './my-leaves.html',
})
export class MyLeaves {
  private fb = inject(FormBuilder);
  private leaveService = inject(LeaveService);
  private notification = inject(NotificationService);
  private dialogService = inject(DialogService);
  private settingsService = inject(SettingsService);
  autoMarkLate = signal<boolean>(true);

  currentUser = signal<CurrentUser | null>(this.getStoredUser());
  leaves = signal<LeaveRequest[]>([]);
  statusFilter = signal<string>('All');
  searchTerm = signal<string>('');
  loading = signal<boolean>(true);
  showApplyForm = signal<boolean>(false);
  allowLeaveCancel = signal<boolean>(true);
  lateThresholdTime = signal<string>('09:30');

  leaveTypes: LeaveType[] = [
    'Casual Leave',
    'Sick Leave',
    'Earned Leave',
    'Unpaid Leave',
  ];

  displayedColumns = ['leaveType', 'dates', 'days', 'reason', 'status', 'actions'];

  leaveForm = this.fb.nonNullable.group({
    leaveType: ['Casual Leave' as LeaveType, Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    reason: ['', [Validators.required, Validators.minLength(5)]],
  });

  // Summary counts for top cards
  totalCount = computed(() => this.leaves().length);
  pendingCount = computed(
    () => this.leaves().filter((l) => l.status === 'Pending').length
  );
  approvedCount = computed(
    () => this.leaves().filter((l) => l.status === 'Approved').length
  );
  rejectedCount = computed(
    () => this.leaves().filter((l) => l.status === 'Rejected').length
  );

  // Filtered table rows
  filteredLeaves = computed(() => {
    const status = this.statusFilter();
    const query = this.searchTerm().trim().toLowerCase();

    return this.leaves().filter((leave) => {
      const matchesStatus = status === 'All' || leave.status === status;
      const matchesQuery =
        !query ||
        leave.leaveType.toLowerCase().includes(query) ||
        leave.reason.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.loadSettings();
    this.loadMyLeaves();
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

  loadMyLeaves(): void {
    const user = this.currentUser();
    if (!user?.id) {
      this.loading.set(false);
      this.notification.error('User session not found. Please log in again.');
      return;
    }

    this.loading.set(true);
    this.leaveService.getLeavesByEmployee(user.id).subscribe({
      next: (data) => {
        // Show latest applications first
        const sorted = [...data].sort((a, b) =>
          b.appliedOn.localeCompare(a.appliedOn)
        );
        this.leaves.set(sorted);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load leaves:', err);
        this.notification.error('Failed to load your leave records.');
        this.loading.set(false);
      },
    });
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  setStatusFilter(status: string): void {
    this.statusFilter.set(status);
  }

  toggleApplyForm(): void {
    this.showApplyForm.update((v) => !v);
    if (!this.showApplyForm()) {
      this.leaveForm.reset({ leaveType: 'Casual Leave' });
    }
  }

  calculateDays(start: string, end: string): number {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff + 1 : 0;
  }

  onApplyLeave(): void {
    if (this.leaveForm.invalid) {
      this.leaveForm.markAllAsTouched();
      return;
    }

    const user = this.currentUser();
    if (!user?.id) return;

    const { leaveType, startDate, endDate, reason } = this.leaveForm.getRawValue();
    const days = this.calculateDays(startDate, endDate);

    if (days <= 0) {
      this.notification.error('End date must be on or after start date.');
      return;
    }

    const payload: Omit<LeaveRequest, 'id'> = {
      employeeId: user.id,
      employeeName: user.fullName,
      leaveType,
      startDate,
      endDate,
      days,
      reason: reason.trim(),
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0],
    };

    this.leaveService.applyLeave(payload).subscribe({
      next: (created) => {
        this.leaves.update((list) => [created, ...list]);
        this.notification.success('Leave request submitted successfully.');
        this.leaveForm.reset({ leaveType: 'Casual Leave' });
        this.showApplyForm.set(false);
      },
      error: () => {
        this.notification.error('Failed to submit leave request.');
      },
    });
  }

  onCancelLeave(leave: LeaveRequest): void {
    if (!this.allowLeaveCancel()) {
      this.notification.error(
        'Leave cancellation is currently disabled by the administrator.'
      );
      return;
    }
    
    if (leave.status !== 'Pending') {
      this.notification.error('Only pending leave requests can be cancelled.');
      return;
    }

    this.dialogService
      .openConfirmation(
        'Cancel Leave Request?',
        `Are you sure you want to cancel your ${leave.leaveType} (${leave.startDate} to ${leave.endDate})?`,
        'Cancel Leave',
        'Keep',
        'danger'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        this.leaveService.deleteLeave(leave.id).subscribe({
          next: () => {
            this.leaves.update((list) =>
              list.filter((item) => item.id !== leave.id)
            );
            this.notification.success('Leave request cancelled.');
          },
          error: () => {
            this.notification.error('Failed to cancel leave request.');
          },
        });
      });
  }
}
