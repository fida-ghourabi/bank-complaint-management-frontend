import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes =[

    {
        path : 'dashboard',
        loadComponent: () =>
            import('./pages/dashboard-admin/dashboard-admin.component')
                .then(m => m.DashboardAdminComponent)
    },
  
    
];