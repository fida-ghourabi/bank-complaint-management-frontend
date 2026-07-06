import { Routes } from '@angular/router';

export const PROFILE_ROUTES: Routes =[

    {
        path : 'client',
        loadComponent: () =>
            import('./pages/client-profile/client-profile.component')
                .then(m => m.ClientProfileComponent)
    },
    {
        path : 'agent',
        loadComponent: () =>
            import('./pages/agent-profile/agent-profile.component')
                .then(m => m.AgentProfileComponent)
    },

];