import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from '../services/auth.service';


export const authGuard: CanActivateFn = (route, state) => {


  const authService = inject(AuthService);

  const router = inject(Router);



  // Vérifier si utilisateur connecté

  if(authService.isAuthenticated()){

    return true;

  }



  // Sinon redirection login

  router.navigate(['/auth/login']);

  return false;

};