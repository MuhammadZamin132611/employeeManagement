import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { Router } from '@angular/router';
import { LoginService } from '../../services/login-service';
import { NotificationService } from '../../services/notification-service';

@Component({
  imports: [MaterialModule, ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  private readonly fb = inject(FormBuilder);

  readonly hidePassword = signal(true);
  readonly isSubmitting = signal(false);
  private router = inject(Router);
  private loginService = inject(LoginService);
  private notification = inject(NotificationService);

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [true],
  });

  togglePasswordVisibility(): void {
    this.hidePassword.update((v) => !v);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();

    this.loginService.login(email, password).subscribe({
      next: (user: any) => {
        if (user) {
          localStorage.setItem('currentUser', JSON.stringify(user));
          if (user.role === 'ADMIN') {
            this.router.navigate(['/admin-dashboard']);
          } else {
            this.router.navigate(['/user-dashboard']);
          }
          console.log('Login successful', user);
          this.notification.success('Login successful');
        } else {
          this.notification.error('Invalid email or password.');
        }
      },
      error: (err: any) => {
        this.notification.error('Unable to connect to the server.', err);
      }
    })

    this.isSubmitting.set(true);

    setTimeout(() => {
      this.isSubmitting.set(false);

    }, 1200);
  }

  onSignup() {
    this.router.navigate(['/signup']);
  }
}
