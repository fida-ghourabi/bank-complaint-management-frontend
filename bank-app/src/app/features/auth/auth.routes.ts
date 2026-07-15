import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
    {
        path: 'login',
        loadComponent: () =>
            import('./pages/auth/auth.component')
                .then(m => m.AuthComponent)


    }
    



];