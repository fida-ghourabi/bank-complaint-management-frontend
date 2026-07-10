import { Inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, Subscription, interval } from 'rxjs';
import { map } from 'rxjs/operators';
import { mockAgentNotifications } from '../data/mockagentnotif.data';
import { mockClientNotifications } from '../data/mockclientnotif.data';
import { ReclamationNotification} from '../models/reclamationnotification.model';
import { NotifType } from '../enums/notiftype.enum';
import { UserType } from '../enums/usertype.enum';
@Injectable({
  providedIn: 'root'
})
export class NotificationService {

 
  private notificationsSubject = new BehaviorSubject<ReclamationNotification[]>([]);
  readonly notifications$: Observable<ReclamationNotification[]> = this.notificationsSubject.asObservable();
  
  readonly unreadCount$: Observable<number> = this.notifications$.pipe(
    map(list => list.filter(n => !n.read).length)
  );
 
  private currentUserType: UserType = UserType.CLIENT;
  private readonly isBrowser: boolean;
  private pollingSub?: Subscription;
 
  readonly mockAgentNotifications = mockAgentNotifications;
  readonly mockClientNotifications = mockClientNotifications;
  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }
 
  /**
   * Initialise le flux de notifications pour un type d'utilisateur donné.
   *
   * TODO backend : remplacer par un appel HTTP (ex: GET /api/notifications?userType=...)
   * filtré côté serveur sur les seuls événements suivants :
   *  - agent  : NotifType.NOUVELLE / NotifType.REPONSE_CLIENT / NotifType.SLA
   *  - client : NotifType.REPONSE_AGENT / NotifType.CHANGEMENT_ETAT (avec status
   *             parmi ComplaintStatus.RESOLUE, REJETEE, CLOTUREE)
   * et idéalement un abonnement WebSocket / SSE pour le temps réel.
   */
  init(userType: UserType): void {
    this.currentUserType = userType;
    const initial = userType === UserType.AGENT
      ? this.mockAgentNotifications()
      : this.mockClientNotifications();
    this.notificationsSubject.next(initial);
 
    // IMPORTANT : ne jamais démarrer de setInterval/polling côté serveur (SSR).
    // Un timer qui se répète indéfiniment empêche Angular Universal de considérer
    // l'application comme "stable", et le rendu serveur reste bloqué en attente
    // pour toujours (page qui ne finit jamais de charger).
    if (!this.isBrowser) return;
 
    this.pollingSub?.unsubscribe();
    // runOutsideAngular : évite aussi de déclencher une détection de changement
    // Angular toutes les 20s pour rien côté navigateur.
    this.ngZone.runOutsideAngular(() => {
      this.pollingSub = interval(20000).subscribe(() => {
        this.ngZone.run(() => this.simulateIncoming());
      });
    });
    // TODO backend : remplacer ce polling de démo par un WebSocket / SSE réel,
    // ouvert uniquement côté navigateur (même précaution : if (!this.isBrowser) return;).
  }
 
  markAsRead(id: string): void {
    const updated = this.notificationsSubject.value.map(n =>
      n.id === id ? { ...n, read: true } : n
    );
    this.notificationsSubject.next(updated);
    // TODO backend : PATCH /api/notifications/:id { read: true }
  }
 
  markAllAsRead(): void {
    const updated = this.notificationsSubject.value.map(n => ({ ...n, read: true }));
    this.notificationsSubject.next(updated);
    // TODO backend : PATCH /api/notifications/mark-all-read
  }
 
  private simulateIncoming(): void {
    const incoming: ReclamationNotification = this.currentUserType === UserType.AGENT
      ? {
          id: 'live-' + Date.now(),
          type: NotifType.NOUVELLE,
          title: 'Nouvelle réclamation',
          message: 'Réclamation #REC-' + Math.floor(2500 + Math.random() * 400) + ' vient d\'être déposée',
          date: new Date(),
          read: false,
          reclamationId: 'REC-' + Math.floor(2500 + Math.random() * 400)
        }
      : {
          id: 'live-' + Date.now(),
          type: NotifType.REPONSE_AGENT,
          title: 'Réponse de votre conseiller',
          message: 'Votre conseiller vient de répondre à votre réclamation',
          date: new Date(),
          read: false,
          reclamationId: 'REC-2451'
        };
 
    this.notificationsSubject.next([incoming, ...this.notificationsSubject.value]);
  }
 
  iconFor(type: NotifType): string {
    switch (type) {
      case NotifType.NOUVELLE: return 'M12 5v14M5 12h14';
      case NotifType.REPONSE_CLIENT:
      case NotifType.REPONSE_AGENT: return 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z';
      case NotifType.SLA: return 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z';
      case NotifType.CHANGEMENT_ETAT: return 'M20 6 9 17l-5-5';
      default: return 'M12 5v14M5 12h14';
    }
  }
 
  timeAgo(date: Date): string {
    const diffMs = Date.now() - date.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'à l\'instant';
    if (mins < 60) return `il y a ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `il y a ${hours} h`;
    const days = Math.floor(hours / 24);
    return `il y a ${days} j`;
  }

  
}