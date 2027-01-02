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
  currentUser = signal<CurrentUser | null>(this.getStoredUser());
  toggleSidebar = output<void>();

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
