import { Routes, Router } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
export const routes: Routes = [



// ===========================
// PUBLIC
// ===========================


    {
        path: 'auth',
        loadChildren: () =>
            import('./features/auth/auth.routes')
                .then(m => m.AUTH_ROUTES)
    },
    
    
// ===========================
// ESPACE CONNECTE
// ===========================


    {
    path: '',
    component: MainLayoutComponent,
    canActivate:[
      authGuard
      ],
    children: [

// ===========================
// CLIENT : réclamations
// ===========================


      {
        path: 'complaints',
        canActivate:[
          roleGuard(['Client'])
          ],
        loadChildren: () =>
          import('./features/complaints/complaints.routes')
            .then(m => m.COMPLAINT_ROUTES)
      },

 // ===========================
// AGENT : gestion réclamations
// ===========================

      {
        path: 'management',
        canActivate:[
        roleGuard(['Admin','Agent'])
        ],
        loadChildren: () =>
          import('./features/complaint-management/complaint-management.routes')
            .then(m => m.COMPLAINT_LIST_ROUTES)
      },


// ===========================
// ADMIN : dashboard
// ===========================

      {
        path: 'admin',
        canActivate:[
        roleGuard(['Admin'])
        ],
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes')
            .then(m => m.DASHBOARD_ROUTES)
      },

// ===========================
// ADMIN : gestion users
// ===========================
      {
        path : 'users',
        canActivate:[
        roleGuard(['Admin'])
        ],
        loadChildren: () =>
            import('./features/users-management/users-management.routes')
                .then(m => m.USERS_MANAGEMENT_ROUTES)
      },
// ===========================
// PROFILE
// ===========================
      {
        path : 'profile',
        canActivate:[
        roleGuard(['Client','Agent'])
        ],

        loadChildren: () =>
            import('./features/profile/profile.routes')
                .then(m => m.PROFILE_ROUTES)
      },
      
    ]
  },
      {
        path: '**',
        redirectTo: 'auth/login',
        pathMatch: 'full'
    },
];
