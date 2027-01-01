import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MaterialModule } from '../../../shared/material.module';
import { EmployeeService } from '../../../services/employee-service';
import { LeaveService } from '../../../services/leave-service';
import { AttendanceService } from '../../../services/attendance-service';
import { AnnouncementService } from '../../../services/announcement-service';
import { NotificationService } from '../../../services/notification-service';
import { Employee } from '../../../shared/models/login.model';
import { LeaveRequest } from '../../../shared/models/leaves.model';
import { AttendanceRecord } from '../../../shared/models/attendance.model';
import { Announcement } from '../../../shared/models/announcement.model';
import { forkJoin } from 'rxjs';

interface StatBar {
  label: string;
  count: number;
  percent: number;
  colorClass: string;
}

@Component({
  imports: [CommonModule, MaterialModule],
  selector: 'app-reports',
  styleUrl: './reports.css',
  templateUrl: './reports.html',
})
export class Reports {
  private employeeService = inject(EmployeeService);
  private leaveService = inject(LeaveService);
  private attendanceService = inject(AttendanceService);
  private announcementService = inject(AnnouncementService);
  private notification = inject(NotificationService);

  employees = signal<Employee[]>([]);
  leaves = signal<LeaveRequest[]>([]);
  attendance = signal<AttendanceRecord[]>([]);
  announcements = signal<Announcement[]>([]);
  loading = signal<boolean>(true);

  today = new Date();

  // --- Employee KPIs ---
  totalEmployees = computed(() => this.employees().length);
  activeEmployees = computed(
    () => this.employees().filter((e) => e.isActive !== false).length
  );
  inactiveEmployees = computed(
    () => this.totalEmployees() - this.activeEmployees()
  );
  adminCount = computed(
    () => this.employees().filter((e) => e.role === 'ADMIN').length
  );
  userCount = computed(
    () => this.employees().filter((e) => e.role === 'USER').length
  );

  // --- Leave KPIs & Breakdown ---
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

  leaveStatusBars = computed<StatBar[]>(() => {
    const total = this.totalLeaves() || 1;
    return [
      {
        label: 'Approved',
        count: this.approvedLeaves(),
        percent: Math.round((this.approvedLeaves() / total) * 100),
        colorClass: 'bg-emerald-500',
      },
      {
        label: 'Pending',
        count: this.pendingLeaves(),
        percent: Math.round((this.pendingLeaves() / total) * 100),
        colorClass: 'bg-amber-500',
      },
      {
        label: 'Rejected',
        count: this.rejectedLeaves(),
        percent: Math.round((this.rejectedLeaves() / total) * 100),
        colorClass: 'bg-red-500',
      },
    ];
  });

  // --- Attendance KPIs & Breakdown ---
  totalAttendance = computed(() => this.attendance().length);
  presentCount = computed(
    () => this.attendance().filter((a) => a.status === 'Present').length
  );
  lateCount = computed(
    () => this.attendance().filter((a) => a.status === 'Late').length
  );
  halfDayCount = computed(
    () => this.attendance().filter((a) => a.status === 'Half Day').length
  );
  absentCount = computed(
    () => this.attendance().filter((a) => a.status === 'Absent').length
  );

  attendanceRate = computed(() => {
    const total = this.totalAttendance();
    if (!total) return 0;
    const attended = this.presentCount() + this.lateCount() + this.halfDayCount();
    return Math.round((attended / total) * 100);
  });

  attendanceBars = computed<StatBar[]>(() => {
    const total = this.totalAttendance() || 1;
    return [
      {
        label: 'Present',
        count: this.presentCount(),
        percent: Math.round((this.presentCount() / total) * 100),
        colorClass: 'bg-emerald-500',
      },
      {
        label: 'Late',
        count: this.lateCount(),
        percent: Math.round((this.lateCount() / total) * 100),
        colorClass: 'bg-amber-500',
      },
      {
        label: 'Half Day',
        count: this.halfDayCount(),
        percent: Math.round((this.halfDayCount() / total) * 100),
        colorClass: 'bg-indigo-500',
      },
      {
        label: 'Absent',
        count: this.absentCount(),
        percent: Math.round((this.absentCount() / total) * 100),
        colorClass: 'bg-red-500',
      },
    ];
  });

  // --- Announcements ---
  totalAnnouncements = computed(() => this.announcements().length);
  highPriorityAnnouncements = computed(
    () => this.announcements().filter((a) => a.priority === 'High').length
  );

  // --- Per-Employee Summary Table ---
  employeeSummary = computed(() => {
    const leaves = this.leaves();
    const attendance = this.attendance();

    return this.employees().map((emp) => {
      const empLeaves = leaves.filter((l) => l.employeeId === emp.id);
      const empAtt = attendance.filter((a) => a.employeeId === emp.id);
      return {
        fullName: emp.fullName,
        email: emp.email,
        role: emp.role,
        isActive: emp.isActive !== false,
        totalLeaves: empLeaves.length,
        pendingLeaves: empLeaves.filter((l) => l.status === 'Pending').length,
        presentDays: empAtt.filter(
          (a) => a.status === 'Present' || a.status === 'Late'
        ).length,
      };
    });
  });

  displayedColumns = [
    'employee',
    'role',
    'status',
    'totalLeaves',
    'pendingLeaves',
    'presentDays',
  ];

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loading.set(true);
    forkJoin({
      employees: this.employeeService.getAllEmployee(),
      leaves: this.leaveService.getAllLeaves(),
      attendance: this.attendanceService.getAllAttendance(),
      announcements: this.announcementService.getAllAnnouncements(),
    }).subscribe({
      next: ({ employees, leaves, attendance, announcements }) => {
        this.employees.set(employees);
        this.leaves.set(leaves);
        this.attendance.set(attendance);
        this.announcements.set(announcements);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load reports data:', err);
        this.notification.error('Failed to load analytics data.');
        this.loading.set(false);
      },
    });
  }

  // Export employee summary report as CSV
  exportCsv(): void {
    const rows = this.employeeSummary();
    if (!rows.length) {
      this.notification.error('No data available to export.');
      return;
    }

    const header = [
      'Employee Name',
      'Email',
      'Role',
      'Status',
      'Total Leaves',
      'Pending Leaves',
      'Present Days',
    ];
    const csvLines = [
      header.join(','),
      ...rows.map((r) =>
        [
          `"${r.fullName}"`,
          `"${r.email}"`,
          r.role,
          r.isActive ? 'Active' : 'Inactive',
          r.totalLeaves,
          r.pendingLeaves,
          r.presentDays,
        ].join(',')
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `workpulse-report-${this.today.toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    this.notification.success('Report exported as CSV.');
  }

  getInitial(name: string): string {
    return (name || 'U').charAt(0).toUpperCase();
  }
}
