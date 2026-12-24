import { Component, Input } from '@angular/core';

@Component({
  selector: 'tx-brand-logo',
  standalone: true,
  template: `
    <div class="brand" [class.light]="light">
      <div class="mark">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 6.5C4 5.12 5.12 4 6.5 4h11C18.88 4 20 5.12 20 6.5v8.2c0 1.38-1.12 2.5-2.5 2.5h-11C5.12 17.2 4 16.08 4 14.7V6.5z" fill="#1D4ED8"/>
          <rect x="6.5" y="6.8" width="11" height="5.2" rx="1.4" fill="#ECFEFF"/>
          <path d="M6.5 14.6h3M14.5 14.6h3" stroke="#06B6D4" stroke-width="2" stroke-linecap="round"/>
          <circle cx="8" cy="19.2" r="1.6" fill="#06B6D4"/>
          <circle cx="16" cy="19.2" r="1.6" fill="#06B6D4"/>
        </svg>
      </div>
      @if (!compact) {
        <div class="brand-text">
          <span class="name">Transit<span class="accent">X</span></span>
          <span class="tag">Smart Campus Transit</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .brand { display: inline-flex; align-items: center; gap: 11px; user-select: none; }
    .mark {
      width: 38px; height: 38px; border-radius: 10px;
      background: linear-gradient(135deg, #0F2D59 0%, #0B1F3A 100%);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 8px rgba(11, 31, 58, 0.25);
      border: 1px solid rgba(6, 182, 212, 0.35);
      flex-shrink: 0;
    }
    .brand.light .mark { background: #ffffff; border-color: rgba(255,255,255,0.25); }
    .brand-text { display: flex; flex-direction: column; line-height: 1.1; }
    .name {
      font-family: var(--tx-font-display);
      font-size: 19px; font-weight: 800; color: var(--tx-navy); letter-spacing: -0.03em;
    }
    .brand.light .name { color: #FFFFFF; }
    .accent { color: var(--tx-cyan); }
    .tag { font-size: 10.5px; font-weight: 500; color: var(--tx-text-muted); margin-top: 2px; letter-spacing: 0.02em; }
    .brand.light .tag { color: #94A3B8; }
  `]
})
export class BrandLogoComponent {
  @Input() light = false;
  @Input() compact = false;
}
