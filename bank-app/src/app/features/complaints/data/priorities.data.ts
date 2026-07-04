import { PriorityOption } from '../models/priority-option.model';
import { ComplaintPriority } from '../../../shared/enums/complaint-priority.enum';

export const PRIORITIES: PriorityOption[] = [
  {
    value: ComplaintPriority.NORMAL,
    label: 'Normale',
    description: 'Traitement standard',
    sla: '5 jours'
  },
  {
    value: ComplaintPriority.URGENT,
    label: 'Urgente',
    description: 'Traitement accéléré',
    sla: '48 heures'
  },
  {
    value: ComplaintPriority.CRITICAL,
    label: 'Critique',
    description: 'Incident majeur',
    sla: '24 heures'
  }
];