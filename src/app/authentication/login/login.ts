import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { Router } from '@angular/router';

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

    console.log(this.loginForm.value);

    this.isSubmitting.set(true);

    const { email } = this.loginForm.getRawValue();
    setTimeout(() => {
      this.isSubmitting.set(false);

    }, 1200);
  }

  onSignup(){
    this.router.navigate(['/signup']);
  }
}
