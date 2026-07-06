import { Routes } from '@angular/router';

export const USERS_MANAGEMENT_ROUTES: Routes = [
    {
        path : 'management',
        loadComponent: () =>
            import('./pages/users-management/users-management.component')
                .then(m => m.UsersManagementComponent)
    }
]