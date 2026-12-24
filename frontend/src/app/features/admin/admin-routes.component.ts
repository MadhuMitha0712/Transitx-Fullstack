import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { RouteDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-routes',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, StatusBadgeComponent, ModalComponent, ConfirmDialogComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Routes & Boarding Stops</h1>
        <p class="page-subtitle">Define college transport corridors, pickup sequences, landmarks, and annual fees.</p>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Create Route</button>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else if (routes().length === 0) {
      <div class="card"><tx-empty-state title="No routes configured" description="Create your first route with ordered boarding stops."></tx-empty-state></div>
    } @else {
      <div class="grid-2">
        @for (r of routes(); track r.id) {
          <div class="card">
            <div class="card-header">
              <div>
                <div class="flex items-center gap-2">
                  <span class="route-code">{{ r.routeCode }}</span>
                  <span class="card-title">{{ r.routeName }}</span>
                </div>
                <div class="card-subtitle">{{ r.startPoint }} → {{ r.endPoint }} • {{ r.distanceKm }} km • {{ r.estimatedDurationMins }} mins</div>
              </div>
              <tx-status-badge [status]="r.active ? 'ACTIVE' : 'INACTIVE'"></tx-status-badge>
            </div>
            <div class="card-pad">
              <div class="flex flex-wrap justify-between gap-2 mb-3">
                <span class="text-muted">Annual Fee: <strong class="text-navy">{{ r.annualFee | currency:'INR':'symbol':'1.0-0' }}</strong></span>
                <span class="text-muted">{{ r.assignedBusCount }} buses • {{ r.studentCount }} students</span>
              </div>

              <div class="route-timeline">
                @for (st of r.stops; track st.stopOrder; let first = $first; let last = $last) {
                  <div class="stop-row">
                    <div class="stop-dot" [class.first]="first" [class.last]="last"></div>
                    <div class="flex justify-between" style="flex:1;gap:8px;flex-wrap:wrap;">
                      <div>
                        <div class="fw-600 text-navy">{{ st.stopName }}</div>
                        @if (st.landmark) { <div class="cell-secondary">{{ st.landmark }}</div> }
                      </div>
                      <span class="time-chip">{{ st.pickupTime || '—' }}</span>
                    </div>
                  </div>
                }
              </div>

              <div class="flex gap-2 mt-4" style="justify-content:flex-end;">
                <button class="btn btn-secondary btn-sm" (click)="openEdit(r)">Edit Route</button>
                <button class="btn btn-ghost btn-sm text-danger" (click)="deleteTarget.set(r)">Delete</button>
              </div>
            </div>
          </div>
        }
      </div>
    }

    <tx-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Route & Stops' : 'Create Route'" (close)="modalOpen.set(false)" maxWidth="720px">
      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Route Code *</label><input class="form-control" formControlName="routeCode" placeholder="R-104"></div>
          <div class="form-group"><label class="form-label">Route Name *</label><input class="form-control" formControlName="routeName" placeholder="East Campus Express"></div>
          <div class="form-group"><label class="form-label">Start Point *</label><input class="form-control" formControlName="startPoint"></div>
          <div class="form-group"><label class="form-label">End Point *</label><input class="form-control" formControlName="endPoint"></div>
          <div class="form-group"><label class="form-label">Distance (km) *</label><input type="number" step="0.1" class="form-control" formControlName="distanceKm"></div>
          <div class="form-group"><label class="form-label">Est. Duration (mins) *</label><input type="number" class="form-control" formControlName="estimatedDurationMins"></div>
          <div class="form-group"><label class="form-label">Annual Fee (₹) *</label><input type="number" class="form-control" formControlName="annualFee"></div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select class="form-control" formControlName="active">
              <option [ngValue]="true">Active</option>
              <option [ngValue]="false">Inactive</option>
            </select>
          </div>
        </div>

        <div class="stops-head">
          <h4>Route Stops</h4>
          <button type="button" class="btn btn-secondary btn-sm" (click)="addStop()">+ Add Stop</button>
        </div>

        <div formArrayName="stops" class="stops-list">
          @for (ctrl of stopsArray.controls; track $index) {
            <div [formGroupName]="$index" class="stop-editor">
              <span class="seq">{{ $index + 1 }}</span>
              <input class="form-control" formControlName="stopName" placeholder="Stop name *">
              <input class="form-control" formControlName="pickupTime" placeholder="07:30 AM">
              <input class="form-control" formControlName="landmark" placeholder="Landmark">
              <button type="button" class="btn btn-ghost btn-icon text-danger" (click)="removeStop($index)" title="Remove stop">&times;</button>
            </div>
          }
        </div>

        <div class="flex mt-4" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Saving...' : 'Save Route' }}</button>
        </div>
      </form>
    </tx-modal>

    <tx-confirm-dialog [open]="!!deleteTarget()" title="Delete Route"
      [message]="'Delete route ' + (deleteTarget()?.routeCode || '') + '? Routes with allocated students cannot be deleted.'"
      (cancel)="deleteTarget.set(null)" (confirm)="confirmDelete()" [busy]="saving()"></tx-confirm-dialog>
  `,
  styles: [`
    .route-code { padding: 3px 8px; border-radius: 6px; background: var(--tx-navy); color: #fff; font-size: 11.5px; font-weight: 700; }
    .time-chip { font-size: 12px; font-weight: 600; color: var(--tx-blue); background: var(--tx-blue-soft); padding: 2px 8px; border-radius: 6px; height: fit-content; }
    .stops-head { display: flex; justify-content: space-between; align-items: center; margin: 20px 0 10px; padding-top: 14px; border-top: 1px solid var(--tx-border); }
    .stops-head h4 { font-size: 14px; font-weight: 700; }
    .stops-list { display: flex; flex-direction: column; gap: 8px; }
    .stop-editor { display: grid; grid-template-columns: 28px 1.4fr 0.9fr 1.2fr 36px; gap: 8px; align-items: center; }
    .seq { width: 26px; height: 26px; border-radius: 50%; background: var(--tx-blue-soft); color: var(--tx-blue); font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
    @media (max-width: 640px) {
      .stop-editor {
        grid-template-columns: 28px 1fr 1fr 36px;
        padding: 10px;
        border: 1px solid var(--tx-border);
        border-radius: 9px;
        background: var(--tx-surface-alt);
      }
      .stop-editor input[formControlName="stopName"] { grid-column: 2 / 4; }
      .stop-editor button { grid-column: 4; grid-row: 1; }
      .stop-editor input[formControlName="pickupTime"] { grid-column: 1 / 3; }
      .stop-editor input[formControlName="landmark"] { grid-column: 3 / 5; }
    }
  `]
})
export class AdminRoutesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<RouteDto | null>(null);
  readonly routes = signal<RouteDto[]>([]);

  readonly form = this.fb.group({
    routeCode: ['', Validators.required],
    routeName: ['', Validators.required],
    startPoint: ['', Validators.required],
    endPoint: ['TransitX Main Campus', Validators.required],
    distanceKm: [12, [Validators.required, Validators.min(0)]],
    estimatedDurationMins: [40, [Validators.required, Validators.min(1)]],
    annualFee: [15000, [Validators.required, Validators.min(0)]],
    active: [true],
    stops: this.fb.array([])
  });

  get stopsArray(): FormArray { return this.form.get('stops') as FormArray; }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getRoutes().subscribe({
      next: (r) => { this.routes.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  addStop(name = '', time = '', landmark = ''): void {
    this.stopsArray.push(this.fb.group({
      stopName: [name, Validators.required],
      pickupTime: [time],
      landmark: [landmark]
    }));
  }

  removeStop(i: number): void { this.stopsArray.removeAt(i); }

  openAdd(): void {
    this.editingId.set(null);
    this.stopsArray.clear();
    this.form.reset({ routeCode: '', routeName: '', startPoint: '', endPoint: 'TransitX Main Campus', distanceKm: 12, estimatedDurationMins: 40, annualFee: 15000, active: true });
    this.addStop('', '07:15 AM', '');
    this.addStop('TransitX Main Campus', '08:15 AM', 'Main Gate');
    this.modalOpen.set(true);
  }

  openEdit(r: RouteDto): void {
    this.editingId.set(r.id);
    this.stopsArray.clear();
    this.form.patchValue({
      routeCode: r.routeCode, routeName: r.routeName, startPoint: r.startPoint, endPoint: r.endPoint,
      distanceKm: r.distanceKm, estimatedDurationMins: r.estimatedDurationMins, annualFee: r.annualFee, active: r.active
    });
    r.stops.forEach((s) => this.addStop(s.stopName, s.pickupTime, s.landmark));
    this.modalOpen.set(true);
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      stops: (raw.stops as { stopName: string; pickupTime: string; landmark: string }[]).map((s, idx) => ({
        stopName: s.stopName, stopOrder: idx + 1, pickupTime: s.pickupTime, landmark: s.landmark
      }))
    };
    const req$ = this.editingId() ? this.api.updateRoute(this.editingId()!, payload) : this.api.createRoute(payload);
    req$.subscribe({
      next: () => { this.saving.set(false); this.modalOpen.set(false); this.toast.success('Route saved.'); this.load(); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.saving.set(true);
    this.api.deleteRoute(t.id).subscribe({
      next: () => { this.saving.set(false); this.deleteTarget.set(null); this.toast.success('Route deleted.'); this.load(); },
      error: (err) => { this.saving.set(false); this.deleteTarget.set(null); this.toast.error(extractError(err)); }
    });
  }
}
