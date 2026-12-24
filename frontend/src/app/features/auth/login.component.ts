import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent],
  template: `
    <div class="auth-page">
      <!-- Brand Panel -->
      <section class="brand-panel">
        <tx-brand-logo [light]="true"></tx-brand-logo>

        <div class="hero">
          <div class="pill">College Transport SaaS Platform</div>
          <h1>Smarter campus commutes, unified in one place.</h1>
          <p>
            Manage college buses, routes, student allocations, fee payments, daily attendance,
            and live trip statuses across four dedicated role portals.
          </p>

          <div class="feature-grid">
            <div class="feat">
              <div class="feat-n">04</div>
              <div class="feat-l">Role-Based Portals</div>
            </div>
            <div class="feat">
              <div class="feat-n">100%</div>
              <div class="feat-l">MySQL + JWT Secured</div>
            </div>
            <div class="feat">
              <div class="feat-n">Live</div>
              <div class="feat-l">Seat & Fee Sync</div>
            </div>
          </div>
        </div>

        <div class="brand-foot">
          © 2026 TransitX • Smart College Transport Management System
        </div>
      </section>

      <!-- Form Panel -->
      <section class="form-panel">
        <div class="form-card">
          <div class="mobile-logo">
            <tx-brand-logo></tx-brand-logo>
          </div>
          <h2>Welcome back</h2>
          <p class="sub">Sign in with your college email and password to access your dashboard.</p>

          @if (errorMsg()) {
            <div class="alert alert-danger">{{ errorMsg() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="form-group mb-3">
              <label class="form-label" for="email">Email Address</label>
              <input id="email" type="email" class="form-control" formControlName="email"
                     placeholder="name@transitx.edu" autocomplete="email"
                     [class.invalid]="submitted() && form.controls.email.invalid">
              @if (submitted() && form.controls.email.invalid) {
                <span class="form-error">Please enter a valid email address.</span>
              }
            </div>

            <div class="form-group mb-2">
              <div class="flex justify-between items-center">
                <label class="form-label" for="password">Password</label>
                <a routerLink="/forgot-password" class="forgot-link">Forgot password?</a>
              </div>
              <input id="password" type="password" class="form-control" formControlName="password"
                     placeholder="Enter your password" autocomplete="current-password"
                     [class.invalid]="submitted() && form.controls.password.invalid">
              @if (submitted() && form.controls.password.invalid) {
                <span class="form-error">Password is required.</span>
              }
            </div>

            <button type="submit" class="btn btn-primary btn-lg btn-block mt-3" [disabled]="loading()">
              {{ loading() ? 'Signing in...' : 'Sign In to TransitX' }}
            </button>
          </form>

          <p class="switch-link">
            New student? <a routerLink="/register">Create a student account</a>
          </p>

          <!-- Quick Demo Credentials Picker -->
          <div class="demo-box">
            <div class="demo-title">Quick Demo Accounts (for evaluation)</div>
            <div class="demo-grid">
              <button type="button" class="demo-chip" (click)="fill('admin@transitx.edu', 'Admin@123')">
                <strong>Admin</strong><span>admin&#64;transitx.edu</span>
              </button>
              <button type="button" class="demo-chip" (click)="fill('arjun@transitx.edu', 'Student@123')">
                <strong>Student</strong><span>arjun&#64;transitx.edu</span>
              </button>
              <button type="button" class="demo-chip" (click)="fill('driver1@transitx.edu', 'Driver@123')">
                <strong>Driver</strong><span>driver1&#64;transitx.edu</span>
              </button>
              <button type="button" class="demo-chip" (click)="fill('staff1@transitx.edu', 'Staff@123')">
                <strong>Staff</strong><span>staff1&#64;transitx.edu</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .auth-page { display: grid; grid-template-columns: 1.05fr 1fr; min-height: 100vh; background: var(--tx-bg); }
    .brand-panel {
      background: linear-gradient(145deg, #08172B 0%, #0B1F3A 55%, #113463 100%);
      color: #fff; padding: 40px 48px; display: flex; flex-direction: column; justify-content: space-between;
      position: relative; overflow: hidden;
    }
    .brand-panel::after {
      content: ''; position: absolute; right: -120px; bottom: -120px; width: 380px; height: 380px;
      border-radius: 50%; background: radial-gradient(circle, rgba(6,182,212,0.18) 0%, transparent 70%);
      pointer-events: none;
    }
    .hero { max-width: 500px; margin: 40px 0; position: relative; z-index: 1; }
    .pill {
      display: inline-flex; padding: 6px 12px; border-radius: 99px; font-size: 11.5px; font-weight: 600;
      background: rgba(6,182,212,0.16); color: #67E8F9; border: 1px solid rgba(6,182,212,0.35); margin-bottom: 18px;
    }
    .hero h1 { font-size: 38px; line-height: 1.15; font-weight: 800; color: #fff; margin-bottom: 16px; }
    .hero p { font-size: 15px; color: #CBD5E1; line-height: 1.65; }
    .feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 32px; }
    .feat {
      padding: 16px; border-radius: 12px; background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.1);
    }
    .feat-n { font-family: var(--tx-font-display); font-size: 24px; font-weight: 800; color: #67E8F9; }
    .feat-l { font-size: 12px; color: #CBD5E1; margin-top: 4px; }
    .brand-foot { font-size: 12px; color: #94A3B8; position: relative; z-index: 1; }

    .form-panel { display: flex; align-items: center; justify-content: center; padding: 32px 24px; }
    .form-card {
      width: 100%; max-width: 440px; background: #fff;
      border: 1px solid var(--tx-border); border-radius: 16px; padding: 34px;
      box-shadow: var(--tx-shadow-md);
    }
    .mobile-logo { display: none; margin-bottom: 22px; }
    .form-card h2 { font-size: 25px; font-weight: 800; color: var(--tx-navy); }
    .sub { color: var(--tx-text-muted); font-size: 13.5px; margin: 6px 0 22px; }
    .forgot-link { font-size: 12.5px; font-weight: 600; }
    .switch-link { text-align: center; font-size: 13.5px; color: var(--tx-text-secondary); margin-top: 18px; }
    .switch-link a { font-weight: 600; }

    .demo-box { margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--tx-border); }
    .demo-title { font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--tx-text-muted); margin-bottom: 10px; }
    .demo-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .demo-chip {
      text-align: left; padding: 8px 10px; border-radius: 8px;
      border: 1px solid var(--tx-border); background: var(--tx-surface-alt);
      cursor: pointer; display: flex; flex-direction: column; gap: 1px; transition: all 0.14s;
    }
    .demo-chip:hover { border-color: var(--tx-blue); background: var(--tx-blue-soft); }
    .demo-chip strong { font-size: 12px; color: var(--tx-navy); }
    .demo-chip span { font-size: 11px; color: var(--tx-text-muted); }

    @media (max-width: 960px) {
      .auth-page { grid-template-columns: 1fr; }
      .brand-panel { display: none; }
      .mobile-logo { display: block; }
    }
    @media (max-width: 480px) {
      .form-card { padding: 24px 18px; }
      .demo-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly errorMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  fill(email: string, password: string): void {
    this.form.setValue({ email, password });
    this.errorMsg.set('');
  }

  submit(): void {
    this.submitted.set(true);
    this.errorMsg.set('');
    if (this.form.invalid) return;

    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.success(`Welcome back, ${res.user.fullName}!`);
        this.auth.redirectForRole(res.user.role);
      },
      error: (err) => {
        this.loading.set(false);
        const fallback = err?.status === 401
          ? 'Invalid email or password.'
          : 'Unable to reach server or request rejected. Please try again.';
        this.errorMsg.set(extractError(err, fallback));
      }
    });
  }
}
