import { Component, HostListener, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/pages/topbar/topbar.component';
import { AuthService } from '../../core/services/auth.service';
import { Router, NavigationEnd} from '@angular/router';
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    SidebarComponent,
    TopbarComponent,
    ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent implements OnInit {

  sidebarOpen = true;
  pageTitle = 'Nouvelle réclamation';

  // Source unique : sidebar et topbar affichent la même identité.
  currentUser = {
    name: '',
    role: ''
  };

  private readonly collapseBreakpoint = 960;
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: object, private authService: AuthService, private router: Router) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {

  const user = this.authService.getCurrentUser();

  if (user) {
    this.currentUser = {
      name: user.fullName ?? '',
      role: user.role ?? ''
    };
  }

  if (this.isBrowser) {

    this.applyResponsiveState(window.innerWidth);

    // Redirection depuis "/"
    if (this.router.url === '/') {

      const role = this.authService.getRole();

      switch (role) {

        case 'Admin':
          this.pageTitle = 'Tableau de bord';
          this.router.navigate(['/admin/dashboard']);
          break;

        case 'Agent':
          this.pageTitle = 'Les réclamations';
          this.router.navigate(['/management/complaints']);
          break;

        case 'Client':
          this.pageTitle = 'Mes réclamations';
          this.router.navigate(['/complaints/list']);
          break;

        default:
          this.router.navigate(['/auth/login']);
          break;
      }

    } else {

      // Si on arrive directement sur une URL
      this.updatePageTitle(this.router.url);
    }
  }
}

private updatePageTitle(url: string): void {

  if (url.includes('/admin/dashboard')) {
    this.pageTitle = 'Tableau de bord';
  }
  else if (url.includes('/complaints/create')) {
    this.pageTitle = 'Nouvelle réclamation';
  }
  else if (url.includes('/complaints/list')) {
    this.pageTitle = 'Mes réclamations';
  }
  else if (url.includes('/management/complaints')) {
    this.pageTitle = 'Les réclamations';
  }
  else if (url.includes('/users/management')) {
    this.pageTitle = 'Gérer users';
  }
  else if (url.includes('/profile/client') ||
           url.includes('/profile/agent')) {
    this.pageTitle = 'Mon profil';
  }
}

  @HostListener('window:resize', ['$event.target.innerWidth'])
  onResize(width: number): void {
    this.applyResponsiveState(width);
  }

  private applyResponsiveState(width: number): void {
    if (width < this.collapseBreakpoint) {
      this.sidebarOpen = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  changePage(title: string): void {
    this.pageTitle = title;
  }
}