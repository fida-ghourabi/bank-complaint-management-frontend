import { ReclamationNotification } from '../models/reclamationnotification.model';
import { NotifType } from '../enums/notiftype.enum';
  
  export const mockAgentNotifications = (): ReclamationNotification[] => {
    return [
      {
        id: 'a1',
        type: NotifType.NOUVELLE,
        title: 'Nouvelle réclamation',
        message: 'Réclamation #REC-2451 déposée par Mohamed Trabelsi (Carte bancaire bloquée)',
        date: new Date(Date.now() - 6 * 60 * 1000),
        read: false,
        reclamationId: 'REC-2451'
      },
      {
        id: 'a2',
        type: NotifType.SLA,
        title: 'Délai de traitement proche',
        message: 'La réclamation #REC-2438 doit être traitée avant 17h00 aujourd\'hui',
        date: new Date(Date.now() - 45 * 60 * 1000),
        read: false,
        reclamationId: 'REC-2438'
      },
      {
        id: 'a3',
        type: NotifType.REPONSE_CLIENT,
        title: 'Réponse du client',
        message: 'Le client a répondu sur la réclamation #REC-2401 (virement non crédité)',
        date: new Date(Date.now() - 3 * 60 * 60 * 1000),
        read: false,
        reclamationId: 'REC-2401'
      },
      {
        id: 'a4',
        type: NotifType.SLA,
        title: 'Délai de traitement proche',
        message: 'La réclamation #REC-2379 arrive à échéance dans 2 heures',
        date: new Date(Date.now() - 20 * 60 * 60 * 1000),
        read: true,
        reclamationId: 'REC-2379'
      },
      {
        id: 'a5',
        type: NotifType.NOUVELLE,
        title: 'Nouvelle réclamation',
        message: 'Réclamation #REC-2390 déposée par Sonia Karray (Frais bancaires contestés)',
        date: new Date(Date.now() - 26 * 60 * 60 * 1000),
        read: true,
        reclamationId: 'REC-2390'
      }
    ];
  }