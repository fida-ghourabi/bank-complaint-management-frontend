import { NotifType } from '../enums/notiftype.enum';
import { ComplaintStatus } from '../../../shared/enums/complaint-status.enum';
export interface ReclamationNotification {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  date: Date;
  read: boolean;
  reclamationId?: string;
  /**
   * Renseigné uniquement quand type === NotifType.CHANGEMENT_ETAT.
   * Utilise directement votre enum ComplaintStatus (RESOLUE, REJETEE ou CLOTUREE
   * dans ce contexte — OUVERTE/ENCOURS ne génèrent pas de notification client).
   */
  status?: ComplaintStatus;
}