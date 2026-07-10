import { ReclamationNotification } from '../models/reclamationnotification.model';
import { NotifType } from '../enums/notiftype.enum';
import { ComplaintStatus } from '../../../shared/enums/complaint-status.enum';
export const mockClientNotifications = (): ReclamationNotification[] => {
    return [
      {
        id: 'c1',
        type: NotifType.REPONSE_AGENT,
        title: 'Réponse de votre conseiller',
        message: 'Votre conseiller a répondu à votre réclamation #REC-2451 (Carte bancaire bloquée)',
        date: new Date(Date.now() - 12 * 60 * 1000),
        read: false,
        reclamationId: 'REC-2451'
      },
      {
        id: 'c2',
        type: NotifType.CHANGEMENT_ETAT,
        status: ComplaintStatus.RESOLUE,
        title: 'Réclamation résolue',
        message: 'Votre réclamation #REC-2355 a été résolue. Consultez le détail de la solution apportée',
        date: new Date(Date.now() - 5 * 60 * 60 * 1000),
        read: false,
        reclamationId: 'REC-2355'
      },
      {
        id: 'c3',
        type: NotifType.CHANGEMENT_ETAT,
        status: ComplaintStatus.REJETEE,
        title: 'Réclamation rejetée',
        message: 'Votre réclamation #REC-2299 a été rejetée. Le motif est disponible dans le détail',
        date: new Date(Date.now() - 30 * 60 * 60 * 1000),
        read: false,
        reclamationId: 'REC-2299'
      },
      {
        id: 'c4',
        type: NotifType.REPONSE_AGENT,
        title: 'Réponse de votre conseiller',
        message: 'Votre conseiller a répondu à votre réclamation #REC-2438',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        read: true,
        reclamationId: 'REC-2438'
      },
      {
        id: 'c5',
        type: NotifType.CHANGEMENT_ETAT,
        status: ComplaintStatus.CLOTUREE,
        title: 'Réclamation clôturée',
        message: 'Votre réclamation #REC-2280 a été clôturée',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        read: true,
        reclamationId: 'REC-2280'
      }
    ];
  }