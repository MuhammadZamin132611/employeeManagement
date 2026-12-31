import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MaterialModule } from '../../../shared/material.module';
import { LeaveService } from '../../../services/leave-service';
import { NotificationService } from '../../../services/notification-service';
import { DialogService } from '../../../services/dialog-service';
import { LeaveRequest, LeaveStatus } from '../../../shared/models/leaves.model';
import { DatePipe } from '@angular/common';

@Component({
  imports: [MaterialModule, DatePipe],
  selector: 'app-leaves',
  styleUrl: './leaves.css',
  templateUrl: './leaves.html',
})
export class Leaves implements OnInit {
  private leaveService = inject(LeaveService);
  private notification = inject(NotificationService);
  private dialogService = inject(DialogService);

  leaves = signal<LeaveRequest[]>([]);
  statusFilter = signal<string>('All');
  searchTerm = signal<string>('');
  loading = signal<boolean>(true);

  displayedColumns = [
    'employee',
    'leaveType',
    'dates',
    'days',
    'reason',
    'status',
    'actions',
  ];

  // Summary KPI counts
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
        leave.employeeName?.toLowerCase().includes(query) ||
        leave.leaveType?.toLowerCase().includes(query) ||
        leave.reason?.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.loadAllLeaves();
  }

  loadAllLeaves(): void {
    this.loading.set(true);
    this.leaveService.getAllLeaves().subscribe({
      next: (data) => {
        const sorted = [...data].sort((a, b) =>
          b.appliedOn.localeCompare(a.appliedOn)
        );
        this.leaves.set(sorted);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load leaves:', err);
        this.notification.error('Failed to load leave requests.');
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

  onUpdateStatus(leave: LeaveRequest, newStatus: LeaveStatus): void {
    if (leave.status === newStatus) return;

    const isApprove = newStatus === 'Approved';
    this.dialogService
      .openConfirmation(
        isApprove ? 'Approve Leave?' : 'Reject Leave?',
        `Are you sure you want to ${isApprove ? 'approve' : 'reject'} ${leave.employeeName}'s ${leave.leaveType}?`,
        isApprove ? 'Approve' : 'Reject',
        'Cancel',
        isApprove ? 'info' : 'warning'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        this.leaveService.updateLeaveStatus(leave.id, newStatus).subscribe({
          next: () => {
            this.leaves.update((list) =>
              list.map((item) =>
                item.id === leave.id ? { ...item, status: newStatus } : item
              )
            );
            this.notification.success(
              `${leave.employeeName}'s leave marked as ${newStatus}.`
            );
          },
          error: () => {
            this.notification.error('Failed to update leave status.');
          },
        });
      });
  }

  onDelete(leave: LeaveRequest): void {
    this.dialogService
      .openConfirmation(
        'Delete Leave Record?',
        `Are you sure you want to delete ${leave.employeeName}'s ${leave.leaveType} (${leave.startDate} to ${leave.endDate})?`,
        'Delete',
        'Cancel',
        'danger'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        this.leaveService.deleteLeave(leave.id).subscribe({
          next: () => {
            this.leaves.update((list) =>
              list.filter((item) => item.id !== leave.id)
            );
            this.notification.success('Leave record deleted.');
          },
          error: () => {
            this.notification.error('Failed to delete leave record.');
          },
        });
      });
  }

  getInitial(name: string): string {
    return (name || 'U').charAt(0).toUpperCase();
  }
}
