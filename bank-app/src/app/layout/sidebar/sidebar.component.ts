import {
  Component,
  Input,
  Output,
  EventEmitter
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  FolderKanban,
  Users,
  BarChart3,
  Settings,
  User,
  LogOut,
  LucideAngularModule
} from 'lucide-angular';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    LucideAngularModule
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

  @Input() collapsed = false;
  @Input() userName = 'Amine Ben Salah';
  @Input() userRole = 'Client particulier';

  @Output()
  pageChange = new EventEmitter<string>();

  User = User;
  LogOut = LogOut;

   navItems = [
    {
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      route: '/admin/dashboard',
      active: false
    },
    {
      label: 'Nouvelle réclamation',
      icon: FilePlus,
      route: '/complaints/create',
      active: true
    },
    {
      label: 'Mes réclamations',
      icon: ClipboardList,
      route: '/complaints/list',
      active: false
    },
    {
      label: 'Les réclamations',
      icon: FolderKanban,
      route: '/management/complaints',
      active: false
    },
    {
      label: 'Gérer users',
      icon: Users,
      route: '/users/management',
      active: false
    },

    {
      label: 'Statistiques',
      icon: BarChart3,
      route: '/statistics',
      active: false
    },

    {
      label: 'Paramètres',
      icon: Settings,
      route: '/settings',
      active: false
    }
  ];
  constructor(
    public authService: AuthService,
    private router: Router,
  ) {}


  ngOnInit(){

  const role =
  this.authService.getRole();


  if(role==='Client'){

  this.navItems =
  this.navItems.filter(item=>

  [
  '/complaints/create',
  '/complaints/list',
  '/profile/client',
  '/settings',
  '/statistics'

  ]
  .includes(item.route)

  );

  }


  if(role==='Agent'){

  this.navItems =
  this.navItems.filter(item=>

  [
  '/management/complaints',
  '/profile/agent',
  '/settings',
  '/statistics'
  ]
  .includes(item.route)

  );

  }



  if(role==='Admin'){

  this.navItems =
  this.navItems.filter(item=>

  [
  '/admin/dashboard',
  '/users/management',
  '/settings',
  '/statistics'
  ]
  .includes(item.route)

  );

  }


}
  get initials(): string {
    return this.userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase())
      .join('');
  }

  setActive(selected: any) {

    this.navItems.forEach(item => item.active = false);

    selected.active = true;

    this.pageChange.emit(selected.label);

  }


  logoutUser(): void {

    this.authService
        .logoutUser()
        .subscribe({

            next:()=>{

                console.log(
                "Déconnexion réussie"
                );


                this.router.navigate([
                '/auth/login'
                ]);

            },


            error:(error)=>{

                console.error(
                "Erreur logout",
                error
                );


                this.router.navigate([
                '/auth/login'
                ]);

            }

        });

}

goToProfile(): void {

  const role = this.authService.getRole();


  switch(role) {

    case 'Agent':
      this.router.navigate(['/profile/agent']);
      break;


    case 'Client':
      this.router.navigate(['/profile/client']);
      break;



    default:
      this.router.navigate(['/auth/login']);
      break;

  }

}

}