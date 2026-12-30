import { Component, computed, inject, signal } from '@angular/core';
import { MaterialModule } from '../../shared/material.module';
import { Router } from '@angular/router';

interface Employee {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarColor: string;
  role: string;
  department: 'Engineering' | 'Product' | 'Design' | 'People' | 'Finance';
  status: 'Active' | 'On Leave' | 'Remote';
  joinDate: string;
}

interface KpiCard {
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down' | 'neutral';
  icon: string;
  iconBg: string;
  iconColor: string;
}

interface CoreModule {
  title: string;
  description: string;
  icon: string;
  badge: string;
  accentClass: string;
}

interface LeaveRequest {
  id: number;
  employeeName: string;
  role: string;
  dates: string;
  type: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface Announcement {
  id: number;
  title: string;
  meta: string;
  icon: string;
  color: string;
}

@Component({
  imports: [MaterialModule],
  selector: 'app-landing',
  styleUrl: './landing.css',
  templateUrl: './landing.html',
})
export class Landing {

  private router = inject(Router)

  onSignUp() {
    this.router.navigate(['/signup']);
  }

  onLogin() {
    this.router.navigate(['/login']);
  }
  
  readonly navLinks = ['Dashboard', 'Employees', 'Attendance', 'Payroll', 'Reports'];
  readonly departments: Employee['department'][] = ['Engineering', 'Product', 'Design', 'People', 'Finance'];
  readonly displayedColumns = ['employee', 'role', 'department', 'status', 'actions'];

  readonly activeNav = signal<string>('Dashboard');
  readonly searchQuery = signal<string>('');
  readonly selectedDepartment = signal<string>('All');

  readonly employees = signal<Employee[]>([
    {
      id: 'EMP-101',
      name: 'Priya Sharma',
      email: 'priya.sharma@workpulse.io',
      initials: 'PS',
      avatarColor: 'bg-indigo-100 text-indigo-700',
      role: 'Staff Frontend Engineer',
      department: 'Engineering',
      status: 'Active',
      joinDate: 'Mar 2023',
    },
    {
      id: 'EMP-102',
      name: 'Rohan Mehta',
      email: 'rohan.mehta@workpulse.io',
      initials: 'RM',
      avatarColor: 'bg-emerald-100 text-emerald-700',
      role: 'Product Manager',
      department: 'Product',
      status: 'Remote',
      joinDate: 'Jul 2022',
    },
    {
      id: 'EMP-103',
      name: 'Maya Nair',
      email: 'maya.nair@workpulse.io',
      initials: 'MN',
      avatarColor: 'bg-amber-100 text-amber-700',
      role: 'Senior UI/UX Designer',
      department: 'Design',
      status: 'On Leave',
      joinDate: 'Jan 2024',
    },
    {
      id: 'EMP-104',
      name: 'Kabir Verma',
      email: 'kabir.verma@workpulse.io',
      initials: 'KV',
      avatarColor: 'bg-sky-100 text-sky-700',
      role: 'Backend Lead',
      department: 'Engineering',
      status: 'Active',
      joinDate: 'Sep 2021',
    },
    {
      id: 'EMP-105',
      name: 'Sneha Kulkarni',
      email: 'sneha.k@workpulse.io',
      initials: 'SK',
      avatarColor: 'bg-purple-100 text-purple-700',
      role: 'People Partner',
      department: 'People',
      status: 'Active',
      joinDate: 'Nov 2023',
    },
    {
      id: 'EMP-106',
      name: 'Vikram Desai',
      email: 'vikram.desai@workpulse.io',
      initials: 'VD',
      avatarColor: 'bg-rose-100 text-rose-700',
      role: 'Finance Analyst',
      department: 'Finance',
      status: 'Remote',
      joinDate: 'May 2024',
    },
  ]);

  readonly leaveRequests = signal<LeaveRequest[]>([
    {
      id: 1,
      employeeName: 'Maya Nair',
      role: 'Senior UI/UX Designer',
      dates: 'Dec 30 – Jan 2',
      type: 'Annual Leave',
      status: 'Pending',
    },
    {
      id: 2,
      employeeName: 'Arjun Patel',
      role: 'QA Engineer',
      dates: 'Jan 6 – Jan 7',
      type: 'Casual Leave',
      status: 'Pending',
    },
    {
      id: 3,
      employeeName: 'Neha Kapoor',
      role: 'Marketing Lead',
      dates: 'Jan 12',
      type: 'Sick Leave',
      status: 'Approved',
    },
  ]);

  readonly coreModules: CoreModule[] = [
    {
      title: 'Directory & Profiles',
      description: 'Centralized org charts, role histories, and employee documents.',
      icon: 'contacts',
      badge: 'Core',
      accentClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Attendance & Leave',
      description: 'Real-time check-ins, holiday calendars, and one-click approvals.',
      icon: 'schedule',
      badge: 'Live',
      accentClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Payroll & Compensation',
      description: 'Automated salary slips, tax deductions, and reimbursement cycles.',
      icon: 'account_balance_wallet',
      badge: 'Automated',
      accentClass: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Performance Reviews',
      description: 'Quarterly OKRs, 360-degree feedback cycles, and growth tracking.',
      icon: 'trending_up',
      badge: 'Q1 Ready',
      accentClass: 'bg-purple-50 text-purple-600',
    },
  ];

  readonly announcements: Announcement[] = [
    {
      id: 1,
      title: 'New Year’s Day Office Holiday',
      meta: 'Friday, Jan 1, 2027 · All locations closed',
      icon: 'celebration',
      color: 'text-indigo-600',
    },
    {
      id: 2,
      title: 'Q1 Goal Setting Kickoff',
      meta: 'Submit team OKRs by Jan 10, 2027',
      icon: 'flag',
      color: 'text-emerald-600',
    },
    {
      id: 3,
      title: 'Updated Remote Work Policy',
      meta: 'Posted by People Ops · 2 days ago',
      icon: 'campaign',
      color: 'text-amber-600',
    },
  ];

  readonly pendingLeaveCount = computed(() =>
    this.leaveRequests().filter((req) => req.status === 'Pending').length
  );

  readonly kpiCards = computed<KpiCard[]>(() => [
    {
      label: 'Total Employees',
      value: '248',
      delta: '+6% this quarter',
      trend: 'up',
      icon: 'groups',
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
    },
    {
      label: 'Present Today',
      value: '229',
      delta: '92.3% attendance',
      trend: 'up',
      icon: 'how_to_reg',
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'On Leave',
      value: String(12 + (this.pendingLeaveCount() > 0 ? 1 : 0)),
      delta: `${this.pendingLeaveCount()} requests pending`,
      trend: 'down',
      icon: 'event_available',
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Open Positions',
      value: '14',
      delta: '4 in final interview',
      trend: 'neutral',
      icon: 'work_outline',
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
    },
  ]);

  readonly filteredEmployees = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const dept = this.selectedDepartment();

    return this.employees().filter((emp) => {
      const matchesDept = dept === 'All' || emp.department === dept;
      const matchesQuery =
        !query ||
        emp.name.toLowerCase().includes(query) ||
        emp.role.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query) ||
        emp.department.toLowerCase().includes(query);

      return matchesDept && matchesQuery;
    });
  });

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  setActiveNav(link: string): void {
    this.activeNav.set(link);
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedDepartment.set('All');
  }

  updateLeaveStatus(id: number, status: 'Approved' | 'Rejected'): void {
    this.leaveRequests.update((requests) =>
      requests.map((req) => (req.id === id ? { ...req, status } : req))
    );
  }

}
