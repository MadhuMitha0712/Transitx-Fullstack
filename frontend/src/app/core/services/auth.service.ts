import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, MessageResponse, Role, UserInfo } from '../models/models';

const TOKEN_KEY = 'transitx_jwt';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSignal = signal<UserInfo | null>(null);
  private readonly tokenSignal = signal<string | null>(sessionStorage.getItem(TOKEN_KEY));

  readonly currentUser = computed(() => this.userSignal());
  readonly token = computed(() => this.tokenSignal());
  readonly isAuthenticated = computed(() => !!this.tokenSignal());
  readonly role = computed<Role | null>(() => this.userSignal()?.role ?? null);

  constructor(private http: HttpClient, private router: Router) {
    const saved = sessionStorage.getItem(TOKEN_KEY);
    if (saved) {
      this.fetchMe().subscribe({
        error: () => this.clearSession()
      });
    }
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  registerStudent(payload: Record<string, unknown>): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', payload).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  forgotPassword(email: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>('/api/auth/forgot-password', { email });
  }

  resetPassword(token: string, newPassword: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>('/api/auth/reset-password', { token, newPassword });
  }

  fetchMe(): Observable<UserInfo> {
    return this.http.get<UserInfo>('/api/auth/me').pipe(
      tap((user) => this.userSignal.set(user))
    );
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  redirectForRole(role: Role): void {
    switch (role) {
      case 'ADMIN': this.router.navigate(['/admin']); break;
      case 'STUDENT': this.router.navigate(['/student']); break;
      case 'DRIVER': this.router.navigate(['/driver']); break;
      case 'STAFF': this.router.navigate(['/staff']); break;
    }
  }

  getToken(): string | null {
    return this.tokenSignal() || sessionStorage.getItem(TOKEN_KEY);
  }

  private saveSession(res: AuthResponse): void {
    sessionStorage.setItem(TOKEN_KEY, res.token);
    this.tokenSignal.set(res.token);
    this.userSignal.set(res.user);
  }

  private clearSession(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }
}
