import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { NotificationService } from '../../services/notification-service';
import { Router } from '@angular/router';
import { LoginService } from '../../services/login-service';
import { employeeLogin } from '../../shared/models/login.model';

const passwordMatchValidator: ValidatorFn = (
  group: AbstractControl
): ValidationErrors | null => {
  const password = group.get('password')?.value as string | undefined;
  const confirmPassword = group.get('confirmPassword')?.value as string | undefined;
  if (!password || !confirmPassword) {
    return null;
  }
  return password === confirmPassword ? null : { passwordMismatch: true };
};

@Component({
  imports: [ReactiveFormsModule, MaterialModule],
  selector: 'app-signup',
  styleUrl: './signup.css',
  templateUrl: './signup.html',
})
export class Signup {

  private readonly fb = inject(FormBuilder);
  private readonly notification = inject(NotificationService);

  readonly hidePassword = signal(true);
  readonly hideConfirmPassword = signal(true);
  readonly isSubmitting = signal(false);
  private router = inject(Router);
  private loginService = inject(LoginService);

  readonly signupForm = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required]],
      companyName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]],
    },
    { validators: passwordMatchValidator }
  );

  togglePassword(): void {
    this.hidePassword.update((v) => !v);
  }

  toggleConfirmPassword(): void {
    this.hideConfirmPassword.update((v) => !v);
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.notification.success('Please complete all required fields correctly.');
      return;
    }

    const formData = this.signupForm.value;
    const data: employeeLogin = {
      fullName: formData.fullName,
      companyName: formData.companyName,
      email: formData.email,
      password: formData.password,
      role: 'USER',
      acceptTerms: formData.acceptTerms ?? false,
      active: true
    };

    this.loginService.createEmployee(data).subscribe({
      next: (user: any) => {
        this.notification.success('User created successfully.');
        if (user.role === 'ADMIN') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/user-dashboard']);
        }
      }, error: (err: any) => {
        this.notification.error('Failed to creating employee id');
      }
    })

    this.isSubmitting.set(true);
    const { fullName, companyName } = this.signupForm.getRawValue();

    setTimeout(() => {
      this.isSubmitting.set(false);
    }, 1200);
  }

  onSsoSignup(provider: 'Google' | 'Microsoft'): void {
    this.notification.success(`${provider} SSO signup initiated.`);
  }

  openInfo(doc: string): void {
    this.notification.success(`Viewing WorkPulse ${doc}.`);
  }

  onNavigateToLogin(): void {
    this.router.navigate(['/login']);
    this.notification.success('Redirecting to WorkPulse login screen...');
  }
}
