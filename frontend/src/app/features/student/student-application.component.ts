import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ApplicationDto, RouteDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-student-application',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, StatusBadgeComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Transport Application</h1>
        <p class="page-subtitle">Apply for college bus transport by selecting your preferred route and boarding stop.</p>
      </div>
    </div>

    <div class="grid-3-2">
      <div class="card card-pad">
        <h3 class="card-title mb-3">Submit New Application</h3>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group mb-3">
            <label class="form-label">Select Preferred Route *</label>
            <select class="form-control" formControlName="routeId" (change)="onRouteChange()">
              <option [ngValue]="null">— Choose Route —</option>
              @for (r of routes(); track r.id) {
                <option [ngValue]="r.id">{{ r.routeCode }} — {{ r.routeName }} ({{ r.annualFee | currency:'INR':'symbol':'1.0-0' }}/yr)</option>
              }
            </select>
          </div>

          <div class="form-group mb-3">
            <label class="form-label">Preferred Boarding Stop *</label>
            @if (selectedStops().length > 0) {
              <select class="form-control" formControlName="preferredStop">
                <option value="">— Select Boarding Stop —</option>
                @for (s of selectedStops(); track s.stopOrder) {
                  <option [value]="s.stopName">{{ s.stopName }} ({{ s.pickupTime }})</option>
                }
              </select>
            } @else {
              <input class="form-control" formControlName="preferredStop" placeholder="Enter your boarding location">
            }
          </div>

          <div class="form-group mb-3">
            <label class="form-label">Academic Year</label>
            <input class="form-control" formControlName="academicYear">
          </div>

          <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">
            {{ saving() ? 'Submitting...' : 'Submit Application' }}
          </button>
        </form>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">My Application History</div></div>
        @if (loading()) {
          <tx-loading-spinner [compact]="true"></tx-loading-spinner>
        } @else {
          <div class="card-pad" style="display:flex;flex-direction:column;gap:12px;">
            @for (a of apps(); track a.id) {
              <div class="app-item">
                <div class="flex justify-between items-center gap-2">
                  <strong class="text-navy">{{ a.routeCode }} — {{ a.routeName }}</strong>
                  <tx-status-badge [status]="a.status"></tx-status-badge>
                </div>
                <div class="cell-secondary mt-1">Stop: {{ a.preferredStop }} • {{ a.appliedAt | date:'mediumDate' }}</div>
                @if (a.remarks) { <div class="mt-1" style="font-size:12.5px;color:#475569;">Note: {{ a.remarks }}</div> }
              </div>
            } @empty {
              <p class="text-muted">No applications submitted yet.</p>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`.app-item { padding: 14px; border: 1px solid var(--tx-border); border-radius: 10px; background: var(--tx-surface-alt); }`]
})
export class StudentApplicationComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly routes = signal<RouteDto[]>([]);
  readonly apps = signal<ApplicationDto[]>([]);

  readonly form = this.fb.group({
    routeId: [null as number | null, Validators.required],
    preferredStop: ['', Validators.required],
    academicYear: ['2026-2027', Validators.required]
  });

  ngOnInit(): void {
    this.api.getStudentRoutes().subscribe((r) => this.routes.set(r));
    this.loadApps();
  }

  loadApps(): void {
    this.api.getStudentApplications().subscribe({
      next: (r) => { this.apps.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  selectedStops() {
    const id = this.form.controls.routeId.value;
    return this.routes().find((r) => r.id === id)?.stops || [];
  }

  onRouteChange(): void { this.form.controls.preferredStop.setValue(''); }

  submit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.api.submitApplication(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Transport application submitted for admin review.');
        this.form.reset({ routeId: null, preferredStop: '', academicYear: '2026-2027' });
        this.loadApps();
      },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }
}
