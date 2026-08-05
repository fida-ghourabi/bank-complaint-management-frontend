import { Component, HostListener, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/pages/topbar/topbar.component';
import { AuthService } from '../../core/services/auth.service';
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

  constructor(@Inject(PLATFORM_ID) platformId: object, private authService: AuthService) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    // window n'existe pas côté serveur (SSR) : on ne lit la largeur
    // qu'une fois dans le navigateur.
        const user =
    this.authService.getCurrentUser();



    if(user){

    this.currentUser = {

    name: user.fullName ?? '',
    role: user.role ?? ''

    };

    }
    if (this.isBrowser) {
      this.applyResponsiveState(window.innerWidth);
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