import { Component, Input, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BrandLogoComponent } from './brand-logo.component';
import { AuthService } from '../../core/services/auth.service';

export interface NavItem {
  label: string;
  route: string;
  icon: string;
  exact?: boolean;
}

@Component({
  selector: 'tx-app-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, BrandLogoComponent],
  template: `
    <div class="shell">
      <!-- Mobile backdrop -->
      @if (mobileOpen()) {
        <div class="backdrop" (click)="mobileOpen.set(false)"></div>
      }

      <!-- Sidebar -->
      <aside class="sidebar no-print" [class.open]="mobileOpen()" [class.collapsed]="collapsed()">
        <div class="sidebar-top">
          <tx-brand-logo [light]="true" [compact]="collapsed()"></tx-brand-logo>
          <button type="button" class="collapse-btn desktop-only" (click)="collapsed.set(!collapsed())" [title]="collapsed() ? 'Expand' : 'Collapse'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              @if (collapsed()) { <path d="M9 6l6 6-6 6"/> } @else { <path d="M15 6l-6 6 6 6"/> }
            </svg>
          </button>
          <button type="button" class="collapse-btn mobile-only" (click)="mobileOpen.set(false)" aria-label="Close navigation">&times;</button>
        </div>

        <div class="portal-tag" [class.hide]="collapsed()">
          <span>{{ portalLabel }}</span>
        </div>

        <nav class="nav">
          @for (item of navItems; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: !!item.exact }"
              class="nav-link"
              [title]="item.label"
              (click)="mobileOpen.set(false)">
              <span class="nav-icon">
                @switch (item.icon) {
                  @case ('dashboard') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
                  }
                  @case ('bus') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16M8 17v3M16 17v3M7 14h.01M17 14h.01"/></svg>
                  }
                  @case ('users') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  }
                  @case ('driver') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M4.5 16l5-3M19.5 16l-5-3"/></svg>
                  }
                  @case ('route') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H12"/></svg>
                  }
                  @case ('staff') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  }
                  @case ('file') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/></svg>
                  }
                  @case ('fee') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                  }
                  @case ('check') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                  }
                  @case ('chart') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                  }
                  @case ('user') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  }
                  @case ('trip') {
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                  }
                }
              </span>
              @if (!collapsed()) {
                <span class="nav-text">{{ item.label }}</span>
              }
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          @if (!collapsed() && auth.currentUser(); as u) {
            <div class="user-card">
              <div class="avatar">{{ initials(u.fullName) }}</div>
              <div class="u-meta">
                <div class="u-name">{{ u.fullName }}</div>
                <div class="u-id">{{ u.identifier }}</div>
              </div>
            </div>
          }
          <button type="button" class="logout-btn" (click)="auth.logout()" title="Logout">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            @if (!collapsed()) { <span>Sign Out</span> }
          </button>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="main">
        <header class="topbar no-print">
          <div class="topbar-left">
            <button type="button" class="menu-btn mobile-only" (click)="mobileOpen.set(true)" aria-label="Open navigation">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <div class="crumb">
              <span class="crumb-root">TransitX</span>
              <span class="sep">/</span>
              <span class="crumb-cur">{{ portalLabel }}</span>
            </div>
          </div>

          <div class="topbar-right">
            @if (auth.currentUser(); as u) {
              <div class="role-pill">{{ u.role }}</div>
              <div class="top-user desktop-only">
                <span class="tu-name">{{ u.fullName }}</span>
                <span class="tu-email">{{ u.email }}</span>
              </div>
              <div class="top-avatar">{{ initials(u.fullName) }}</div>
            }
          </div>
        </header>

        <main class="content">
          <div class="content-inner">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; width: 100%; background: var(--tx-bg); }
    .sidebar {
      width: var(--tx-sidebar-w); flex-shrink: 0;
      background: linear-gradient(180deg, #0B1F3A 0%, #08172B 100%);
      color: #E2E8F0; display: flex; flex-direction: column;
      position: sticky; top: 0; height: 100vh; z-index: 50;
      transition: width 0.2s ease, transform 0.22s ease;
    }
    .sidebar.collapsed { width: 78px; }
    .sidebar-top {
      height: var(--tx-topbar-h); padding: 0 16px;
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .collapse-btn {
      width: 28px; height: 28px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.05); color: #CBD5E1;
      display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 20px; line-height: 1;
    }
    .collapse-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }
    .portal-tag {
      padding: 16px 20px 6px; font-size: 10.5px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.08em; color: #64748B;
    }
    .portal-tag.hide { opacity: 0; height: 12px; padding: 0; overflow: hidden; }
    .nav { flex: 1; padding: 8px 12px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
    .nav-link {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 12px; border-radius: 9px;
      color: #CBD5E1; font-size: 13.5px; font-weight: 500;
      text-decoration: none; transition: all 0.14s ease; white-space: nowrap;
    }
    .sidebar.collapsed .nav-link { justify-content: center; padding: 11px; }
    .nav-link:hover { background: rgba(255,255,255,0.08); color: #fff; text-decoration: none; }
    .nav-link.active {
      background: var(--tx-blue); color: #fff; font-weight: 600;
      box-shadow: 0 4px 14px rgba(29, 78, 216, 0.45);
    }
    .nav-icon { display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; flex-shrink: 0; }
    .sidebar-footer { padding: 14px 12px 16px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 10px; }
    .user-card {
      display: flex; align-items: center; gap: 10px;
      padding: 10px; border-radius: 10px; background: rgba(255,255,255,0.06);
    }
    .avatar, .top-avatar {
      width: 36px; height: 36px; border-radius: 9px;
      background: linear-gradient(135deg, #1D4ED8, #06B6D4);
      color: #fff; font-weight: 700; font-size: 13px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .u-meta { overflow: hidden; }
    .u-name { font-size: 13px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .u-id { font-size: 11px; color: #94A3B8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .logout-btn {
      width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;
      height: 38px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.14);
      background: transparent; color: #CBD5E1; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .logout-btn:hover { background: rgba(239, 68, 68, 0.16); color: #FCA5A5; border-color: rgba(239, 68, 68, 0.35); }

    .main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .topbar {
      height: var(--tx-topbar-h); background: #fff; border-bottom: 1px solid var(--tx-border);
      padding: 0 24px; display: flex; align-items: center; justify-content: space-between;
      position: sticky; top: 0; z-index: 30;
    }
    .topbar-left, .topbar-right { display: flex; align-items: center; gap: 14px; }
    .menu-btn {
      width: 38px; height: 38px; border-radius: 9px; border: 1px solid var(--tx-border);
      background: #fff; color: var(--tx-navy); display: flex; align-items: center; justify-content: center; cursor: pointer;
    }
    .crumb { display: flex; align-items: center; gap: 8px; font-size: 13.5px; }
    .crumb-root { color: var(--tx-text-muted); font-weight: 500; }
    .sep { color: #CBD5E1; }
    .crumb-cur { color: var(--tx-navy); font-weight: 700; }
    .role-pill {
      padding: 4px 10px; border-radius: 99px; font-size: 11px; font-weight: 700;
      letter-spacing: 0.05em; background: var(--tx-blue-soft); color: var(--tx-blue); border: 1px solid var(--tx-blue-border);
    }
    .top-user { display: flex; flex-direction: column; text-align: right; line-height: 1.25; }
    .tu-name { font-size: 13px; font-weight: 600; color: var(--tx-navy); }
    .tu-email { font-size: 11.5px; color: var(--tx-text-muted); }

    .content { flex: 1; padding: 24px; min-width: 0; }
    .content-inner { max-width: 1440px; margin: 0 auto; width: 100%; }
    .backdrop { display: none; }
    .mobile-only { display: none; }

    @media (max-width: 1023px) {
      .sidebar { position: fixed; left: 0; top: 0; transform: translateX(-100%); width: 270px !important; }
      .sidebar.open { transform: translateX(0); }
      .backdrop { display: block; position: fixed; inset: 0; background: rgba(8, 23, 43, 0.5); z-index: 45; }
      .mobile-only { display: flex; }
      .desktop-only { display: none !important; }
      .topbar { padding: 0 16px; }
      .content { padding: 16px; }
    }
  `]
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  @Input() portalLabel = 'Portal';
  @Input() navItems: NavItem[] = [];
  readonly mobileOpen = signal(false);
  readonly collapsed = signal(false);

  initials(name: string): string {
    return (name || 'U').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  }
}
