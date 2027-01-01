import { Component, computed, inject, output, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MaterialModule } from '../../material.module';
import { CurrentUser, MenuGroup, SIDE_MENU_ITEMS } from '../../models/login.model';
import { DialogService } from '../../../services/dialog-service';

@Component({
  imports: [RouterLink, RouterLinkActive, MaterialModule],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  private router = inject(Router);
  private dialogService = inject(DialogService);

  // Emits when a link is clicked (used to close the drawer on mobile)
  navigate = output<void>();

  currentUser = signal<CurrentUser | null>(this.getStoredUser());

  // Dynamically group menu items allowed for the logged-in role
  menuGroups = computed<MenuGroup[]>(() => {
    const role = this.currentUser()?.role;
    if (!role) return [];

    const allowed = SIDE_MENU_ITEMS.filter((item) => item.roles.includes(role));
    const sections = ['Main', 'Management', 'Personal', 'System'];

    return sections
      .map((title) => ({
        title,
        items: allowed.filter((item) => item.section === title),
      }))
      .filter((group) => group.items.length > 0);
  });

  userInitial = computed(() =>
    (this.currentUser()?.fullName ?? 'U').charAt(0).toUpperCase()
  );

  private getStoredUser(): CurrentUser | null {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  }

  onLinkClick(): void {
    this.navigate.emit();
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
