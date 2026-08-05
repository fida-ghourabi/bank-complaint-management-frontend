import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const PROFILE_ROUTES: Routes =[

    {
        path : 'client',
        canActivate:[
        roleGuard(['Client'])
        ],
        loadComponent: () =>
            import('./pages/client-profile/client-profile.component')
                .then(m => m.ClientProfileComponent)
    },
    {
        path : 'agent',
        canActivate:[
        roleGuard(['Agent'])
        ],
        loadComponent: () =>
            import('./pages/agent-profile/agent-profile.component')
                .then(m => m.AgentProfileComponent)
    },

];