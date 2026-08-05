import { ComplaintStatus } from '../enums/complaint-status.enum';


export function mapComplaintStatus(
  status: string
): ComplaintStatus {

  switch(status) {

    case 'Ouverte':
      return ComplaintStatus.OUVERTE;

    case 'Encours':
    case 'En cours':
      return ComplaintStatus.ENCOURS;

    case 'Resolue':
    case 'Résolue':
      return ComplaintStatus.RESOLUE;

    case 'Cloturee':
    case 'Clôturée':
      return ComplaintStatus.CLOTUREE;

    case 'Rejetee':
    case 'Rejetée':
      return ComplaintStatus.REJETEE;

    default:
      return ComplaintStatus.OUVERTE;
  }

}