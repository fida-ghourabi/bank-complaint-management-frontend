import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NotificationComponent } from '../../components/notification/notification.component';
import { UserType } from '../../enums/usertype.enum';
@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [FormsModule, NotificationComponent],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss'
})
export class TopbarComponent {

 constructor(private router: Router) {}
 
  @Input()
  pageTitle = 'Dashboard';
 
  @Input()
  userName = 'Amine Ben Salah';
 
  @Input()
  userRole = 'Client';
 
  @Input()
  userType: UserType = UserType.CLIENT;
 
  @Output()
  menuClick = new EventEmitter<void>();
 
  searchQuery = '';
 
  get initials(): string {
    return this.userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase())
      .join('');
  }
 
  toggleMenu() {
    this.menuClick.emit();
  }
 
  goToProfile(): void {
    this.router.navigate(['/profile']);
  }
}