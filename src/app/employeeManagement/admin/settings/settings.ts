import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PortalSettings } from '../../../shared/models/settings.model';
import { MaterialModule } from '../../../shared/material.module';
import { SettingsService } from '../../../services/settings-service';
import { NotificationService } from '../../../services/notification-service';
import { DialogService } from '../../../services/dialog-service';

const DEFAULT_SETTINGS: Omit<PortalSettings, 'id'> = {
  companyName: 'WorkPulse',
  supportEmail: 'hr@workpulse.local',
  workStartTime: '09:00',
  workEndTime: '18:00',
  lateThresholdTime: '09:30',
  maxCasualLeaves: 12,
  maxSickLeaves: 10,
  maxEarnedLeaves: 15,
  allowUserSignup: true,
  allowLeaveCancel: true,
  autoMarkLate: true,
  maintenanceMode: false,
};

@Component({
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MaterialModule],
  selector: 'app-settings',
  styleUrl: './settings.css',
  templateUrl: './settings.html',
})
export class Settings implements OnInit {
  private fb = inject(FormBuilder);
  private settingsService = inject(SettingsService);
  private notification = inject(NotificationService);
  private dialogService = inject(DialogService);

  loading = signal<boolean>(true);
  saving = signal<boolean>(false);
  orgId = signal<string | null>(this.getLoggedInOrgId());

  settingsForm = this.fb.nonNullable.group({
    companyName: [DEFAULT_SETTINGS.companyName, [Validators.required, Validators.minLength(2)]],
    supportEmail: [DEFAULT_SETTINGS.supportEmail, [Validators.required, Validators.email]],
    workStartTime: [DEFAULT_SETTINGS.workStartTime, Validators.required],
    workEndTime: [DEFAULT_SETTINGS.workEndTime, Validators.required],
    lateThresholdTime: [DEFAULT_SETTINGS.lateThresholdTime, Validators.required],
    maxCasualLeaves: [DEFAULT_SETTINGS.maxCasualLeaves, [Validators.required, Validators.min(0)]],
    maxSickLeaves: [DEFAULT_SETTINGS.maxSickLeaves, [Validators.required, Validators.min(0)]],
    maxEarnedLeaves: [DEFAULT_SETTINGS.maxEarnedLeaves, [Validators.required, Validators.min(0)]],
    allowUserSignup: [DEFAULT_SETTINGS.allowUserSignup],
    allowLeaveCancel: [DEFAULT_SETTINGS.allowLeaveCancel],
    autoMarkLate: [DEFAULT_SETTINGS.autoMarkLate],
    maintenanceMode: [DEFAULT_SETTINGS.maintenanceMode],
  });

  ngOnInit(): void {
    this.loadSettings();
  }

  private getLoggedInOrgId(): string | null {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
      return JSON.parse(raw)?.organizationId ?? null;
    } catch {
      return null;
    }
  }

  loadSettings(): void {
    const currentOrgId = this.orgId();
    if (!currentOrgId) {
      this.notification.error('Organization ID not found. Please log in again.');
      this.settingsForm.patchValue(DEFAULT_SETTINGS);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.settingsService.getSettingsByOrgId(currentOrgId).subscribe({
      next: (data) => {
        this.settingsForm.patchValue({ ...DEFAULT_SETTINGS, ...data });
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load settings:', err);
        this.notification.error('Failed to load portal settings. Showing defaults.');
        this.settingsForm.patchValue(DEFAULT_SETTINGS);
        this.loading.set(false);
      },
    });
  }

  onSave(): void {
    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      return;
    }

    const currentOrgId = this.orgId();
    if (!currentOrgId) {
      this.notification.error('Organization ID not found. Cannot save settings.');
      return;
    }

    const payload: PortalSettings = {
      id: currentOrgId,
      ...this.settingsForm.getRawValue(),
    };

    this.saving.set(true);
    this.settingsService.updateSettings(currentOrgId, payload).subscribe({
      next: (updated) => {
        this.settingsForm.patchValue(updated);
        this.saving.set(false);
        this.notification.success('Portal settings saved successfully.');
      },
      error: () => {
        this.saving.set(false);
        this.notification.error('Failed to save portal settings.');
      },
    });
  }

  onResetDefaults(): void {
    this.dialogService
      .openConfirmation(
        'Reset Portal Settings?',
        'Are you sure you want to restore all portal settings to their default values?',
        'Reset',
        'Cancel',
        'warning'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        this.settingsForm.patchValue(DEFAULT_SETTINGS);
        this.onSave();
      });
  }
}