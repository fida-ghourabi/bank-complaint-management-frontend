import { Routes } from '@angular/router';

export const AGENT_ROUTES: Routes =[

    {
        path : 'complaints',
        loadComponent: () =>
            import('./pages/complaints-management/complaints-management.component')
                .then(m => m.ComplaintsManagementComponent)
    },

];