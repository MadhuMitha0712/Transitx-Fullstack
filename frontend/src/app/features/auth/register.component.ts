import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent],
  template: `
    <div class="reg-page">
      <div class="reg-card">
        <div class="reg-top">
          <tx-brand-logo></tx-brand-logo>
          <a routerLink="/login" class="btn btn-secondary btn-sm">Back to Sign In</a>
        </div>

        <h2>Student Registration</h2>
        <p class="sub">Register to apply for college bus transport, view routes, track attendance, and manage fees.</p>

        @if (errorMsg()) {
          <div class="alert alert-danger">{{ errorMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input class="form-control" formControlName="fullName" placeholder="e.g. Divya Krishnan"
                     [class.invalid]="submitted() && form.controls.fullName.invalid">
              @if (submitted() && form.controls.fullName.invalid) {
                <span class="form-error">Full name is required.</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Register Number *</label>
              <input class="form-control" formControlName="registerNumber" placeholder="e.g. 24CSE056"
                     [class.invalid]="submitted() && form.controls.registerNumber.invalid">
              @if (submitted() && form.controls.registerNumber.invalid) {
                <span class="form-error">Register number is required.</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">College Email *</label>
              <input type="email" class="form-control" formControlName="email" placeholder="student@transitx.edu"
                     [class.invalid]="submitted() && form.controls.email.invalid">
              @if (submitted() && form.controls.email.invalid) {
                <span class="form-error">Enter a valid email address.</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Password *</label>
              <input type="password" class="form-control" formControlName="password" placeholder="Minimum 6 characters"
                     [class.invalid]="submitted() && form.controls.password.invalid">
              @if (submitted() && form.controls.password.invalid) {
                <span class="form-error">Password must be at least 6 characters.</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Department *</label>
              <select class="form-control" formControlName="department">
                <option value="Computer Science">Computer Science</option>
                <option value="Information Tech">Information Tech</option>
                <option value="AI & Data Science">AI & Data Science</option>
                <option value="Electronics & Comm">Electronics & Comm</option>
                <option value="Electrical Engg">Electrical Engg</option>
                <option value="Mechanical Engg">Mechanical Engg</option>
                <option value="Civil Engg">Civil Engg</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Year of Study *</label>
              <select class="form-control" formControlName="yearOfStudy">
                <option [ngValue]="1">1st Year</option>
                <option [ngValue]="2">2nd Year</option>
                <option [ngValue]="3">3rd Year</option>
                <option [ngValue]="4">4th Year</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Phone Number *</label>
              <input class="form-control" formControlName="phone" placeholder="e.g. 9840123456"
                     [class.invalid]="submitted() && form.controls.phone.invalid">
              @if (submitted() && form.controls.phone.invalid) {
                <span class="form-error">Valid phone number is required.</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Guardian Phone</label>
              <input class="form-control" formControlName="guardianPhone" placeholder="Emergency contact number">
            </div>

            <div class="form-group full">
              <label class="form-label">Residential Address</label>
              <input class="form-control" formControlName="address" placeholder="Street, area, city">
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-lg btn-block mt-4" [disabled]="loading()">
            {{ loading() ? 'Creating account...' : 'Create Student Account' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .reg-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 28px 16px; background: var(--tx-bg); }
    .reg-card {
      width: 100%; max-width: 680px; background: #fff;
      border: 1px solid var(--tx-border); border-radius: 16px; padding: 32px;
      box-shadow: var(--tx-shadow-md);
    }
    .reg-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 24px; }
    h2 { font-size: 24px; font-weight: 800; color: var(--tx-navy); }
    .sub { color: var(--tx-text-muted); font-size: 13.5px; margin: 6px 0 22px; }
    @media (max-width: 600px) { .reg-card { padding: 20px 16px; } }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly errorMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    registerNumber: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    department: ['Computer Science', Validators.required],
    yearOfStudy: [1, Validators.required],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    guardianPhone: [''],
    address: ['']
  });

  submit(): void {
    this.submitted.set(true);
    this.errorMsg.set('');
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.registerStudent(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.success('Registration successful! Welcome to TransitX.');
        this.auth.redirectForRole(res.user.role);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(extractError(err, 'Registration failed.'));
      }
    });
  }
}
