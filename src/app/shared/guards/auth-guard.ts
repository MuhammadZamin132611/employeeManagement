import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router  = inject(Router);
  const userStr = localStorage.getItem('currentUser');
  
  if(!userStr){
    return router.createUrlTree(['/']);
  }

  const user = JSON.parse(userStr);
  const expectedRoles = route.data['expectedRole'] as string[] | undefined;

  if(expectedRoles && !expectedRoles.includes(user.role)){
    if(user.role === 'ADMIN'){
      return router.createUrlTree(['/admin-dashboard']);
    }
    return router.createUrlTree(['/user-dashboard']);
  }
  return true;
};
