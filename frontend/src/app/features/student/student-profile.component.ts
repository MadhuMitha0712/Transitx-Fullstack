import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { StudentDto } from '../../core/models/models';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-student-profile',
  standalone: true,
  imports: [ReactiveFormsModule, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">My Profile</h1>
        <p class="page-subtitle">Keep your contact and academic details up to date.</p>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else {
      <div class="card card-pad" style="max-width:720px;">
        <div class="profile-head mb-4">
          <div class="big-avatar">{{ (student()?.fullName || 'S')[0] }}</div>
          <div>
            <h3>{{ student()?.fullName }}</h3>
            <p class="text-muted">{{ student()?.registerNumber }} • {{ student()?.email }}</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-group"><label class="form-label">Full Name *</label><input class="form-control" formControlName="fullName"></div>
            <div class="form-group"><label class="form-label">Phone *</label><input class="form-control" formControlName="phone"></div>
            <div class="form-group"><label class="form-label">Department *</label><input class="form-control" formControlName="department"></div>
            <div class="form-group"><label class="form-label">Year of Study *</label><input type="number" min="1" max="6" class="form-control" formControlName="yearOfStudy"></div>
            <div class="form-group"><label class="form-label">Guardian Phone</label><input class="form-control" formControlName="guardianPhone"></div>
            <div class="form-group"><label class="form-label">Address</label><input class="form-control" formControlName="address"></div>
          </div>
          <div class="flex mt-4" style="justify-content:flex-end;">
            <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">
              {{ saving() ? 'Saving...' : 'Update Profile' }}
            </button>
          </div>
        </form>
      </div>
    }
  `,
  styles: [`
    .profile-head { display: flex; align-items: center; gap: 16px; }
    .big-avatar {
      width: 56px; height: 56px; border-radius: 14px; background: linear-gradient(135deg, #1D4ED8, #06B6D4);
      color: #fff; font-size: 22px; font-weight: 800; display: flex; align-items: center; justify-content: center;
    }
  `]
})
export class StudentProfileComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly student = signal<StudentDto | null>(null);

  readonly form = this.fb.group({
    fullName: ['', Validators.required],
    phone: ['', Validators.required],
    department: ['', Validators.required],
    yearOfStudy: [1, Validators.required],
    guardianPhone: [''],
    address: ['']
  });

  ngOnInit(): void {
    this.api.getStudentProfile().subscribe({
      next: (s) => {
        this.student.set(s);
        this.form.patchValue({
          fullName: s.fullName, phone: s.phone, department: s.department,
          yearOfStudy: s.yearOfStudy, guardianPhone: s.guardianPhone || '', address: s.address || ''
        });
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.api.updateStudentProfile(this.form.getRawValue()).subscribe({
      next: (s) => { this.student.set(s); this.saving.set(false); this.toast.success('Profile updated successfully.'); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }
}
