import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MaterialModule } from '../../shared/material.module';
import { NotificationService } from '../../services/notification-service';
import { LoginService } from '../../services/login-service';
import { SettingsService } from '../../services/settings-service';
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
export class Signup implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly loginService = inject(LoginService);
  private readonly settingsService = inject(SettingsService);

  readonly hidePassword = signal(true);
  readonly hideConfirmPassword = signal(true);
  readonly isSubmitting = signal(false);
  readonly loadingSettings = signal(true);
  readonly allowUserSignup = signal(true);
  readonly maintenanceMode = signal(false);

  readonly canSignup = computed(
    () => !this.maintenanceMode() && this.allowUserSignup()
  );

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

  ngOnInit(): void {
    this.checkSignupSetting();
  }

  private checkSignupSetting(): void {
    this.loadingSettings.set(true);
    this.settingsService.getSettings().subscribe({
      next: (settings) => {
        const isMaintenance = settings?.maintenanceMode === true;
        const signupAllowed = settings?.allowUserSignup !== false;

        this.maintenanceMode.set(isMaintenance);
        this.allowUserSignup.set(signupAllowed);

        if (isMaintenance || !signupAllowed) {
          this.signupForm.disable();
        } else {
          this.signupForm.enable();
        }
        this.loadingSettings.set(false);
      },
      error: () => {
        this.maintenanceMode.set(false);
        this.allowUserSignup.set(true);
        this.loadingSettings.set(false);
      },
    });
  }

  togglePassword(): void {
    this.hidePassword.update((v) => !v);
  }

  toggleConfirmPassword(): void {
    this.hideConfirmPassword.update((v) => !v);
  }

  onSubmit(): void {
    if (this.maintenanceMode()) {
      this.notification.error(
        'Portal is currently under maintenance. Signup is temporarily unavailable.'
      );
      return;
    }

    if (!this.allowUserSignup()) {
      this.notification.error(
        'User registration is currently disabled by the administrator.'
      );
      return;
    }

    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.notification.error('Please complete all required fields correctly.');
      return;
    }

    const formData = this.signupForm.getRawValue();
    const data: employeeLogin = {
      fullName: formData.fullName,
      companyName: formData.companyName,
      email: formData.email,
      password: formData.password,
      role: 'USER',
      acceptTerms: formData.acceptTerms,
      active: true,
    };

    this.isSubmitting.set(true);
    this.loginService.createEmployee(data).subscribe({
      next: (user: any) => {
        this.isSubmitting.set(false);
        this.notification.success('User created successfully.');
        if (user.role === 'ADMIN') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/user-dashboard']);
        }
      },
      error: () => {
        this.isSubmitting.set(false);
        this.notification.error('Failed to create employee account.');
      },
    });
  }

  onSsoSignup(provider: 'Google' | 'Microsoft'): void {
    if (!this.canSignup()) {
      this.notification.error(
        this.maintenanceMode()
          ? 'Portal is under maintenance. Signup is temporarily unavailable.'
          : 'User registration is currently disabled by the administrator.'
      );
      return;
    }
    this.notification.success(`${provider} SSO signup initiated.`);
  }

  openInfo(doc: string): void {
    this.notification.success(`Viewing WorkPulse ${doc}.`);
  }

  onNavigateToLogin(): void {
    this.router.navigate(['/login']);
  }
}