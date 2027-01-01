import { Component, computed, inject, output, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MaterialModule } from '../../material.module';
import { CurrentUser, NavItem } from '../../models/login.model';
import { DialogService } from '../../../services/dialog-service';

@Component({
  imports: [RouterLink, MaterialModule],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {

  private router = inject(Router);
  private dialogService = inject(DialogService);

  // Load current user from localStorage
  currentUser = signal<CurrentUser | null>(this.getStoredUser());

  // Master menu definition with role-based access
  private readonly allNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      route: '/user-dashboard',
      icon: 'dashboard',
      roles: ['USER'],
    },
    {
      label: 'Admin Dashboard',
      route: '/admin-dashboard',
      icon: 'admin_panel_settings',
      roles: ['ADMIN'],
    },
    {
      label: 'Employees',
      route: '/employees',
      icon: 'groups',
      roles: ['ADMIN'], // Admin only
    },
    {
      label: 'Leave Approvals',
      route: '/leave-approvals',
      icon: 'event_available',
      roles: ['ADMIN'], // Admin only
    },
    {
      label: 'My Leaves',
      route: '/my-leaves',
      icon: 'calendar_month',
      roles: ['USER', 'ADMIN'], // Both roles
    },
    {
      label: 'Reports',
      route: '/reports',
      icon: 'bar_chart',
      roles: ['ADMIN'], // Admin only
    },
    {
      label: 'Announcements',
      route: '/announcements',
      icon: 'campaign',
      roles: ['USER', 'ADMIN'], // Both roles
    },
    {
      label: 'Settings',
      route: '/settings',
      icon: 'settings',
      roles: ['ADMIN'], // Admin only
    },
  ];
  toggleSidebar = output<void>();
  // Dynamically filtered links based on logged-in role
  visibleNavItems = computed(() => {
    const role = this.currentUser()?.role;
    if (!role) return [];
    return this.allNavItems.filter((item) => item.roles.includes(role));
  });

  // First letter avatar fallback
  userInitial = computed(() => {
    const name = this.currentUser()?.fullName ?? 'U';
    return name.charAt(0).toUpperCase();
  });

  private getStoredUser(): CurrentUser | null {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  }

  logout(): void {
    this.dialogService
      .openConfirmation(
        'Log out?',
        'Are you sure you want to log out of your account?',
        'Log out',
        'Cancel',
        'warning'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        localStorage.removeItem('currentUser');
        this.currentUser.set(null);
        this.router.navigate(['/'], { replaceUrl: true });
      });
  }
}
