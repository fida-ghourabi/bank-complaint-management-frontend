import { Routes } from '@angular/router';

export const COMPLAINT_ROUTES: Routes =[

    {
        path : 'create',
        loadComponent: () =>
            import('./pages/create-complaint/create-complaint.component')
                .then(m => m.CreateComplaintComponent)
    },
    {
        path : 'list',
        loadComponent: () =>
            import('./pages/complaints-list/complaints-list.component')
                .then(m => m.ComplaintsListComponent)
    },
    
];