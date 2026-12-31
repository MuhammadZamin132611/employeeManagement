import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeService } from '../../../services/employee-service';
import { NotificationService } from '../../../services/notification-service';
import { Employee } from '../../../shared/models/login.model';
import { MaterialModule } from '../../../shared/material.module';

@Component({
  imports: [ReactiveFormsModule, MaterialModule],
  selector: 'app-my-profile',
  styleUrl: './my-profile.css',
  templateUrl: './my-profile.html',
})
export class MyProfile implements OnInit {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);

  profile = signal<Employee | null>(null);
  loading = signal<boolean>(true);
  isEditing = signal<boolean>(false);
  saving = signal<boolean>(false);

  profileForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    companyName: ['', [Validators.required, Validators.minLength(2)]],
  });

  userInitial = computed(() =>
    (this.profile()?.fullName || 'U').charAt(0).toUpperCase()
  );

  ngOnInit(): void {
    this.loadProfile();
  }

  private getLoggedInUserId(): string | null {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
      return JSON.parse(raw)?.id ?? null;
    } catch {
      return null;
    }
  }

  loadProfile(): void {
    const userId = this.getLoggedInUserId();
    if (!userId) {
      this.loading.set(false);
      this.notification.error('User session not found. Please log in again.');
      return;
    }

    this.loading.set(true);
    this.employeeService.getEmployeeById(userId).subscribe({
      next: (data) => {
        const normalized: Employee = {
          ...data,
          isActive: data.isActive ?? true,
        };
        this.profile.set(normalized);
        this.profileForm.patchValue({
          fullName: normalized.fullName,
          companyName: normalized.companyName,
        });
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load profile:', err);
        this.notification.error('Failed to load your profile.');
        this.loading.set(false);
      },
    });
  }

  toggleEdit(): void {
    const current = this.profile();
    if (this.isEditing() && current) {
      this.profileForm.patchValue({
        fullName: current.fullName,
        companyName: current.companyName,
      });
    }
    this.isEditing.update((v) => !v);
  }

  onSave(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const current = this.profile();
    if (!current?.id) return;

    const { fullName, companyName } = this.profileForm.getRawValue();
    this.saving.set(true);

    this.employeeService
      .updateProfile(current.id, {
        fullName: fullName.trim(),
        companyName: companyName.trim(),
      })
      .subscribe({
        next: (updated) => {
          const merged: Employee = {
            ...current,
            ...updated,
            isActive: updated.isActive ?? current.isActive ?? true,
          };
          this.profile.set(merged);

          // Keep localStorage in sync so Header & Sidebar show updated name/company
          localStorage.setItem('currentUser', JSON.stringify(merged));

          this.isEditing.set(false);
          this.saving.set(false);
          this.notification.success('Profile updated successfully.');
        },
        error: () => {
          this.saving.set(false);
          this.notification.error('Failed to update profile.');
        },
      });
  }
}
