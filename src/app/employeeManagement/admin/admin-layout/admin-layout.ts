import { Component, signal, viewChild } from '@angular/core';
import { Header } from '../../../shared/componets/header/header';
import { RouterOutlet } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatSidenav } from '@angular/material/sidenav';
import { MaterialModule } from '../../../shared/material.module';
import { Sidebar } from '../../../shared/componets/sidebar/sidebar';

@Component({
  imports: [Header, RouterOutlet, MaterialModule, Sidebar],
  selector: 'app-admin-layout',
  styleUrl: './admin-layout.css',
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  private drawer = viewChild<MatSidenav>('drawer');
  isMobile = signal(false);

  constructor(breakpointObserver: BreakpointObserver) {
    breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .subscribe((result) => this.isMobile.set(result.matches));
  }

  onNavigate(): void {
    if (this.isMobile()) {
      this.drawer()?.close();
    }
  }
}
