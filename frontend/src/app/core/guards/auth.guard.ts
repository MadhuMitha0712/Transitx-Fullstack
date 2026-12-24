import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Role } from '../models/models';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.getToken()) {
    return router.createUrlTree(['/login']);
  }
  return true;
};

export const roleGuard = (allowed: Role[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.getToken()) {
      return router.createUrlTree(['/login']);
    }
    const current = auth.currentUser();
    if (current) {
      return allowed.includes(current.role) ? true : redirectTree(router, current.role);
    }
    return auth.fetchMe().pipe(
      map((u) => (allowed.includes(u.role) ? true : redirectTree(router, u.role))),
      catchError(() => of(router.createUrlTree(['/login'])))
    );
  };
};

function redirectTree(router: Router, role: Role) {
  const mapRoute: Record<Role, string> = {
    ADMIN: '/admin',
    STUDENT: '/student',
    DRIVER: '/driver',
    STAFF: '/staff'
  };
  return router.createUrlTree([mapRoute[role] || '/login']);
}
