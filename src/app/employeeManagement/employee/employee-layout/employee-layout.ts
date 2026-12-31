import { Component, signal, viewChild } from '@angular/core';
import { Header } from '../../../shared/componets/header/header';
import { RouterOutlet } from '@angular/router';
import { MaterialModule } from '../../../shared/material.module';
import { MatSidenav } from '@angular/material/sidenav';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Sidebar } from '../../../shared/componets/sidebar/sidebar';

@Component({
  imports: [RouterOutlet, Header, MaterialModule, Sidebar],
  selector: 'app-employee-layout',
  styleUrl: './employee-layout.css',
  templateUrl: './employee-layout.html',
})
export class EmployeeLayout {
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
