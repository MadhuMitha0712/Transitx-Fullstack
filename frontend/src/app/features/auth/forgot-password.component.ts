import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent],
  template: `
    <div class="auth-center">
      <div class="auth-box">
        <tx-brand-logo></tx-brand-logo>
        <h2>Forgot Password</h2>
        <p class="sub">Enter your registered email address to generate a password reset token.</p>

        @if (errorMsg()) { <div class="alert alert-danger">{{ errorMsg() }}</div> }
        @if (successMsg()) {
          <div class="alert alert-success">
            <div>
              <strong>Reset Request Received</strong>
              <p class="mt-1">{{ successMsg() }}</p>
              @if (resetToken()) {
                <div class="token-pill">
                  <span>Demo Token:</span> <code>{{ resetToken() }}</code>
                </div>
                <a class="btn btn-primary btn-sm mt-2" [routerLink]="['/reset-password']" [queryParams]="{ token: resetToken() }">
                  Proceed to Reset Password
                </a>
              }
            </div>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group mb-3">
            <label class="form-label">Email Address</label>
            <input type="email" class="form-control" formControlName="email" placeholder="name@transitx.edu">
          </div>
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Requesting...' : 'Generate Reset Token' }}
          </button>
        </form>
        <p class="back"><a routerLink="/login">← Back to Sign In</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-center { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; background: var(--tx-bg); }
    .auth-box { width: 100%; max-width: 440px; background: #fff; border: 1px solid var(--tx-border); border-radius: 16px; padding: 32px; box-shadow: var(--tx-shadow-md); }
    h2 { font-size: 22px; font-weight: 800; margin-top: 20px; }
    .sub { color: var(--tx-text-muted); font-size: 13.5px; margin: 6px 0 20px; }
    .token-pill { margin-top: 10px; padding: 8px 10px; background: #fff; border: 1px dashed #10B981; border-radius: 8px; font-size: 12.5px; color: var(--tx-navy); }
    .token-pill code { font-weight: 700; color: var(--tx-blue); }
    .back { text-align: center; margin-top: 18px; font-size: 13px; font-weight: 600; }
  `]
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');
  readonly resetToken = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    this.auth.forgotPassword(this.form.getRawValue().email).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.successMsg.set(res.message);
        if (res.resetToken) this.resetToken.set(res.resetToken);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(extractError(err));
      }
    });
  }
}
