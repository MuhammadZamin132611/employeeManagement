import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MaterialModule } from '../../../shared/material.module';
import { EmployeeService } from '../../../services/employee-service';
import { LeaveService } from '../../../services/leave-service';
import { AnnouncementService } from '../../../services/announcement-service';
import { NotificationService } from '../../../services/notification-service';
import { Employee } from '../../../shared/models/login.model';
import { Announcement } from '../../../shared/models/announcement.model';
import { LeaveRequest } from '../../../shared/models/leaves.model';
import { forkJoin } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
  imports: [RouterLink, MaterialModule, DatePipe],
  selector: 'app-employee-dashboard',
  styleUrl: './employee-dashboard.css',
  templateUrl: './employee-dashboard.html',
})
export class EmployeeDashboard {
  private employeeService = inject(EmployeeService);
  private leaveService = inject(LeaveService);
  private announcementService = inject(AnnouncementService);
  private notification = inject(NotificationService);

  profile = signal<Employee | null>(null);
  leaves = signal<LeaveRequest[]>([]);
  announcements = signal<Announcement[]>([]);
  loading = signal<boolean>(true);

  today = new Date();

  // Leave KPI counts
  totalLeaves = computed(() => this.leaves().length);
  pendingLeaves = computed(
    () => this.leaves().filter((l) => l.status === 'Pending').length
  );
  approvedLeaves = computed(
    () => this.leaves().filter((l) => l.status === 'Approved').length
  );
  rejectedLeaves = computed(
    () => this.leaves().filter((l) => l.status === 'Rejected').length
  );

  // Announcement KPI counts
  totalAnnouncements = computed(() => this.announcements().length);
  highPriorityCount = computed(
    () => this.announcements().filter((a) => a.priority === 'High').length
  );

  // Top 5 most recent items for dashboard preview
  recentLeaves = computed(() =>
    [...this.leaves()]
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn))
      .slice(0, 5)
  );

  recentAnnouncements = computed(() =>
    [...this.announcements()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4)
  );

  userInitial = computed(() =>
    (this.profile()?.fullName || 'U').charAt(0).toUpperCase()
  );

  ngOnInit(): void {
    this.loadDashboardData();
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

  loadDashboardData(): void {
    const userId = this.getLoggedInUserId();
    if (!userId) {
      this.loading.set(false);
      this.notification.error('User session not found. Please log in again.');
      return;
    }

    this.loading.set(true);
    forkJoin({
      profile: this.employeeService.getEmployeeById(userId),
      leaves: this.leaveService.getLeavesByEmployee(userId),
      announcements:
        this.announcementService.getAnnouncementsByEmployee(userId),
    }).subscribe({
      next: ({ profile, leaves, announcements }) => {
        this.profile.set({ ...profile, isActive: profile.isActive ?? true });
        this.leaves.set(leaves);
        this.announcements.set(announcements);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load user dashboard:', err);
        this.notification.error('Failed to load your dashboard data.');
        this.loading.set(false);
      },
    });
  }
}
