import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'auth/login',
        pathMatch: 'full'
    },
    {
        path: 'auth',
        loadChildren: () =>
            import('./features/auth/auth.routes')
                .then(m => m.AUTH_ROUTES)
    },
    
    {
    path: '',
    component: MainLayoutComponent,

    children: [

     

      {
        path: 'complaints',
        loadChildren: () =>
          import('./features/complaints/complaints.routes')
            .then(m => m.COMPLAINT_ROUTES)
      },
      {
        path: 'management',
        loadChildren: () =>
          import('./features/complaint-management/complaint-management.routes')
            .then(m => m.COMPLAINT_LIST_ROUTES)
      },

      {
        path: 'admin',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes')
            .then(m => m.DASHBOARD_ROUTES)
      },
      {
        path : 'users',
        loadChildren: () =>
            import('./features/users-management/users-management.routes')
                .then(m => m.USERS_MANAGEMENT_ROUTES)
      },
      {
        path : 'profile',
        loadChildren: () =>
            import('./features/profile/profile.routes')
                .then(m => m.PROFILE_ROUTES)
      },
      
    ]
  }
];
