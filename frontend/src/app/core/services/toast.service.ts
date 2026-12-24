import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  show(type: ToastMessage['type'], text: string, durationMs = 4000): void {
    const id = this.counter++;
    this.toasts.update((list) => [...list, { id, type, text }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }

  success(text: string): void { this.show('success', text); }
  error(text: string): void { this.show('error', text, 5500); }
  info(text: string): void { this.show('info', text); }
  warning(text: string): void { this.show('warning', text, 4500); }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
