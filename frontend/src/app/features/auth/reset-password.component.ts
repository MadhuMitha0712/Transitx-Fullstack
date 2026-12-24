import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent],
  template: `
    <div class="auth-center">
      <div class="auth-box">
        <tx-brand-logo></tx-brand-logo>
        <h2>Reset Password</h2>
        <p class="sub">Enter your reset token and choose a strong new password.</p>

        @if (errorMsg()) { <div class="alert alert-danger">{{ errorMsg() }}</div> }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group mb-3">
            <label class="form-label">Reset Token</label>
            <input class="form-control" formControlName="token" placeholder="TX-XXXXXXXXXXXX">
          </div>
          <div class="form-group mb-3">
            <label class="form-label">New Password</label>
            <input type="password" class="form-control" formControlName="newPassword" placeholder="Minimum 6 characters">
          </div>
          <div class="form-group mb-3">
            <label class="form-label">Confirm Password</label>
            <input type="password" class="form-control" formControlName="confirmPassword" placeholder="Re-enter password">
          </div>
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Updating password...' : 'Reset Password' }}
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
    .back { text-align: center; margin-top: 18px; font-size: 13px; font-weight: 600; }
  `]
})
export class ResetPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    token: [this.route.snapshot.queryParamMap.get('token') || '', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  });

  submit(): void {
    const { token, newPassword, confirmPassword } = this.form.getRawValue();
    if (newPassword !== confirmPassword) {
      this.errorMsg.set('Passwords do not match.');
      return;
    }
    this.loading.set(true);
    this.errorMsg.set('');
    this.auth.resetPassword(token, newPassword).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Password reset successfully! Please sign in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(extractError(err));
      }
    });
  }
}
