import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const guestGuard: CanActivateFn = (route, state) => {
  const router  = inject(Router);
  const userStr = localStorage.getItem('currentUser');

  if(userStr){
    const user = JSON.parse(userStr);

    if(user.role === 'ADMIN'){
      return router.createUrlTree(['/admin-dashboard']);
    }
    return router.createUrlTree(['/user-dashboard']);
  }
  return true;
};
