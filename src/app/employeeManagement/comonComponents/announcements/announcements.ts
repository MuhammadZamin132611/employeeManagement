import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MaterialModule } from '../../../shared/material.module';
import { AnnouncementService } from '../../../services/announcement-service';
import { NotificationService } from '../../../services/notification-service';
import { DialogService } from '../../../services/dialog-service';
import { Announcement, AnnouncementCategory, AnnouncementPriority, CurrentUser } from '../../../shared/models/announcement.model';
import { DatePipe } from '@angular/common';

@Component({
  imports: [ReactiveFormsModule, MaterialModule, DatePipe],
  selector: 'app-announcements',
  styleUrl: './announcements.css',
  templateUrl: './announcements.html',
})
export class Announcements {
  private fb = inject(FormBuilder);
  private announcementService = inject(AnnouncementService);
  private notification = inject(NotificationService);
  private dialogService = inject(DialogService);

  currentUser = signal<CurrentUser | null>(this.getStoredUser());
  announcements = signal<Announcement[]>([]);
  categoryFilter = signal<string>('All');
  searchTerm = signal<string>('');
  loading = signal<boolean>(true);
  showCreateForm = signal<boolean>(false);

  categories: AnnouncementCategory[] = [
    'General',
    'Meeting',
    'Holiday',
    'Policy',
    'Event',
  ];

  priorities: AnnouncementPriority[] = ['High', 'Normal', 'Low'];

  announcementForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    category: ['General' as AnnouncementCategory, Validators.required],
    priority: ['Normal' as AnnouncementPriority, Validators.required],
    date: ['' as unknown as Date | string, Validators.required],
    message: ['', [Validators.required, Validators.minLength(5)]],
  });

  // Summary counts for top cards
  totalCount = computed(() => this.announcements().length);
  highPriorityCount = computed(
    () => this.announcements().filter((a) => a.priority === 'High').length
  );
  meetingCount = computed(
    () => this.announcements().filter((a) => a.category === 'Meeting').length
  );

  // Filtered list
  filteredAnnouncements = computed(() => {
    const category = this.categoryFilter();
    const query = this.searchTerm().trim().toLowerCase();

    return this.announcements().filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.loadAnnouncements();
  }

  private getStoredUser(): CurrentUser | null {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  }

  private formatDateOnly(value: Date | string): string {
    if (!value) return '';
    if (typeof value === 'string') return value.split('T')[0];

    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  loadAnnouncements(): void {
    const user = this.currentUser();
    if (!user?.id) {
      this.loading.set(false);
      this.notification.error('User session not found. Please log in again.');
      return;
    }

    this.loading.set(true);
    this.announcementService.getAnnouncementsByEmployee(user.id).subscribe({
      next: (data) => {
        const sorted = [...data].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        this.announcements.set(sorted);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load announcements:', err);
        this.notification.error('Failed to load your announcements.');
        this.loading.set(false);
      },
    });
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  setCategoryFilter(category: string): void {
    this.categoryFilter.set(category);
  }

  toggleCreateForm(): void {
    this.showCreateForm.update((v) => !v);
    if (!this.showCreateForm()) {
      this.announcementForm.reset({
        category: 'General',
        priority: 'Normal',
      });
    }
  }

  onSubmit(): void {
    if (this.announcementForm.invalid) {
      this.announcementForm.markAllAsTouched();
      return;
    }

    const user = this.currentUser();
    if (!user?.id) return;

    const { title, category, priority, date, message } =
      this.announcementForm.getRawValue();

    const payload: Omit<Announcement, 'id'> = {
      employeeId: user.id,
      employeeName: user.fullName,
      title: title.trim(),
      category,
      priority,
      date: this.formatDateOnly(date),
      message: message.trim(),
      createdAt: this.formatDateOnly(new Date()),
    };

    this.announcementService.createAnnouncement(payload).subscribe({
      next: (created) => {
        this.announcements.update((list) => [created, ...list]);
        this.notification.success('Announcement created successfully.');
        this.announcementForm.reset({
          category: 'General',
          priority: 'Normal',
        });
        this.showCreateForm.set(false);
      },
      error: () => {
        this.notification.error('Failed to create announcement.');
      },
    });
  }

  onDelete(item: Announcement): void {
    this.dialogService
      .openConfirmation(
        'Delete Announcement?',
        `Are you sure you want to delete "${item.title}"? This action cannot be undone.`,
        'Delete',
        'Cancel',
        'danger'
      )
      .subscribe((confirmed: any) => {
        if (!confirmed) return;

        this.announcementService.deleteAnnouncement(item.id).subscribe({
          next: () => {
            this.announcements.update((list) =>
              list.filter((a) => a.id !== item.id)
            );
            this.notification.success('Announcement deleted.');
          },
          error: () => {
            this.notification.error('Failed to delete announcement.');
          },
        });
      });
  }
}
