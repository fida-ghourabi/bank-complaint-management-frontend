import {
  Component,
  ElementRef,
  HostListener,
  Input,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { NotificationService } from '../../services/notification.service';
import { ReclamationNotification} from '../../models/reclamationnotification.model';
import { NotifType } from '../../enums/notiftype.enum';
import { ComplaintStatus } from '../../../../shared/enums/complaint-status.enum';
import { UserType } from '../../enums/usertype.enum';
@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.scss'
})
export class NotificationComponent implements OnInit {

  
  @Input()
  userType: UserType = UserType.CLIENT;
 
  /** Nombre de notifications visibles avant le bouton "Voir toutes" */
  @Input()
  collapsedCount = 4;
 
  isOpen = false;
  showAll = false;
 
  notifications$!: Observable<ReclamationNotification[]>;
  unreadCount$!: Observable<number>;
 
  // Exposés au template pour les comparaisons *ngIf / [class]
  readonly NotifType = NotifType;
  readonly ComplaintStatus = ComplaintStatus;
 
  constructor(
    private notificationService: NotificationService,
    private router: Router,
    private elementRef: ElementRef
  ) {}
 
  ngOnInit(): void {
    this.notificationService.init();
    this.notifications$ = this.notificationService.notifications$;
    this.unreadCount$ = this.notificationService.unreadCount$;
  }
 
  get isAgent(): boolean {
    return this.userType === UserType.AGENT;
  }
 
  toggle(event: Event): void {
    event.stopPropagation();
    this.isOpen = !this.isOpen;
    if (!this.isOpen) {
      this.showAll = false; // réinitialise l'affichage à la fermeture
    }
  }
 
  close(): void {
    this.isOpen = false;
    this.showAll = false;
  }
 
  toggleShowAll(): void {
    this.showAll = !this.showAll;
  }
 
  visibleNotifications(all: ReclamationNotification[]): ReclamationNotification[] {
    return this.showAll ? all : all.slice(0, this.collapsedCount);
  }
 
  markAsRead(notif: ReclamationNotification, event: Event): void {
    event.stopPropagation();
    this.notificationService.markAsRead(notif.id);
  }
 
  markAllAsRead(): void {
    this.notificationService.markAllAsRead();
  }
 
  getUserRole(): string {
  return localStorage.getItem('user_role') ?? '';
}

open(notif: ReclamationNotification): void {

  this.notificationService.markAsRead(notif.id);

  this.isOpen = false;


  if (!notif.reclamationId) {
    return;
  }


  const role = this.getUserRole();


  switch(role) {

    case 'Agent':

      this.router.navigate([
        '/management/complaints',
        
      ]);

      break;


    case 'Client':

      this.router.navigate([
        '/complaints/list',
      
      ]);

      break;


    case 'Admin':

      this.router.navigate([
        '/admin/dashboard'
      ]);

      break;


    default:

      console.error('Role inconnu:', role);

  }

}
 
  iconFor(type: NotifType): string {
    return this.notificationService.iconFor(type);
  }
 
  timeAgo(date: Date): string {
    return this.notificationService.timeAgo(date);
  }
 
  /** Classe CSS d'icône : distingue résolue / rejetée / clôturée pour CHANGEMENT_ETAT */
  iconClass(notif: ReclamationNotification): string {
    if (notif.type === NotifType.CHANGEMENT_ETAT && notif.status) {
      return 'icon-etat-' + this.statusSlug(notif.status);
    }
    return 'icon-' + notif.type;
  }
 
  /** Classe CSS "safe" pour la pastille de statut (ex: pill-resolue) */
  pillClass(status: ComplaintStatus): string {
    return 'pill-' + this.statusSlug(status);
  }
 
  private statusSlug(status: ComplaintStatus): string {
    switch (status) {
      case ComplaintStatus.RESOLUE: return 'resolue';
      case ComplaintStatus.REJETEE: return 'rejetee';
      case ComplaintStatus.CLOTUREE: return 'cloturee';
      default: return 'defaut';
    }
  }
 
  trackById(_index: number, notif: ReclamationNotification): string {
    return notif.id;
  }
 
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (this.isOpen && !this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
      this.showAll = false;
    }
  }
 
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isOpen = false;
    this.showAll = false;
  }
}