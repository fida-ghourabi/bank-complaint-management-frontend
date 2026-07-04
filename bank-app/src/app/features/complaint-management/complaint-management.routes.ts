import { Routes } from '@angular/router';

export const COMPLAINT_LIST_ROUTES: Routes =[

    {
        path : 'complaints',
        loadComponent: () =>
            import('./pages/complaints-list/complaints-list.component')
                .then(m => m.ComplaintsListComponent)
    },

];