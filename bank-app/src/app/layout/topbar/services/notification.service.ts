import { Inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, Subscription, interval } from 'rxjs';
import { map } from 'rxjs/operators';
import { mockAgentNotifications } from '../data/mockagentnotif.data';
import { mockClientNotifications } from '../data/mockclientnotif.data';
import { ReclamationNotification} from '../models/reclamationnotification.model';
import { NotifType } from '../enums/notiftype.enum';
import { UserType } from '../enums/usertype.enum';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { NotificationApiDto } from '../models/NotificationApi';
@Injectable({
  providedIn: 'root'
})
export class NotificationService {

 private readonly apiUrl =
`${environment.apiUrl}/notifications`;


  private notificationsSubject = new BehaviorSubject<ReclamationNotification[]>([]);
readonly notifications$ = this.notificationsSubject.asObservable();

  readonly unreadCount$: Observable<number> = this.notifications$.pipe(
    map(list => list.filter(n => !n.read).length)
  );
 
  private readonly isBrowser: boolean;
 

  constructor(
    private http:HttpClient,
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
init():void {


if(!this.isBrowser)
return;



this.loadNotifications();


}
 


private loadNotifications():void {


this.http
.get<NotificationApiDto[]>(this.apiUrl)
.subscribe({

next:data=>{


const notifications =
data.map(n=>({

id:n.id,

type:n.type,

title:n.title,

message:n.message,

read:n.read,

status:n.status,

reclamationId:n.complaintId,

 date: new Date(n.createdAt + 'Z')

}));

console.log('Notifications chargées', notifications
);
this.notificationsSubject.next(
notifications
);


},

error:error=>{

console.error(
'Erreur chargement notifications',
error
);

}

});


}




markAsRead(id: string): void {


this.http
.patch(
`${this.apiUrl}/${id}/read`,
{}
)
.subscribe({

next: () => {

const updated =
this.notificationsSubject.value.map(n =>
n.id === id
? {...n, read:true}
: n
);


this.notificationsSubject.next(updated);

},


error: err => {
console.error(
"Erreur mark as read",
err
);
}


});


}
 

markAllAsRead(): void {


this.http
.patch(
`${this.apiUrl}/read-all`,
{}
)
.subscribe({

next: () => {


const updated =
this.notificationsSubject.value.map(n => ({
...n,
read:true
}));


this.notificationsSubject.next(updated);


},


error: err => {

console.error(
"Erreur mark all read",
err
);

}


});


}




 
 
  
iconFor(type:NotifType):string {


switch(type){


case NotifType.NOUVELLE:

return 'M12 5v14M5 12h14';



case NotifType.REPONSE_CLIENT:

case NotifType.REPONSE_AGENT:

return 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z';



case NotifType.CHANGEMENT_ETAT:

return 'M20 6 9 17l-5-5';



default:

return 'M12 5v14M5 12h14';


}


}


 timeAgo(date:Date):string {


const diffMs =
Date.now()-date.getTime();



const mins =
Math.floor(diffMs/60000);



if(mins < 1)
return 'à l\'instant';



if(mins < 60)
return `il y a ${mins} min`;



const hours =
Math.floor(mins/60);



if(hours < 24)
return `il y a ${hours} h`;



const days =
Math.floor(hours/24);



return `il y a ${days} j`;


}

  
}