import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { StaffDto } from '../../core/models/models';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-staff-profile',
  standalone: true,
  imports: [ReactiveFormsModule, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div><h1 class="page-title">Staff Profile</h1><p class="page-subtitle">Update your contact number and shift preferences.</p></div>
    </div>
    @if (loading()) { <tx-loading-spinner></tx-loading-spinner> } @else {
      @if (profile(); as p) {
      <div class="card card-pad" style="max-width:600px;">
        <div class="mb-4">
          <h3>{{ p.fullName }}</h3>
          <p class="text-muted">{{ p.employeeId }} • {{ p.designation }}</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-group"><label class="form-label">Full Name *</label><input class="form-control" formControlName="fullName"></div>
            <div class="form-group"><label class="form-label">Phone *</label><input class="form-control" formControlName="phone"></div>
            <div class="form-group full"><label class="form-label">Shift Timing</label><input class="form-control" formControlName="shiftTiming"></div>
          </div>
          <div class="flex mt-4" style="justify-content:flex-end;">
            <button class="btn btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Saving...' : 'Update Profile' }}</button>
          </div>
        </form>
      </div>
      }
    }
  `
})
export class StaffProfileComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly profile = signal<StaffDto | null>(null);
  readonly form = this.fb.group({ fullName: ['', Validators.required], phone: ['', Validators.required], shiftTiming: [''] });

  ngOnInit(): void {
    this.api.getStaffDashboard().subscribe({
      next: (r) => {
        this.profile.set(r.profile);
        this.form.patchValue({ fullName: r.profile.fullName, phone: r.profile.phone, shiftTiming: r.profile.shiftTiming || '' });
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.api.updateStaffProfile(this.form.getRawValue()).subscribe({
      next: (p) => { this.profile.set(p); this.saving.set(false); this.toast.success('Profile updated.'); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }
}
