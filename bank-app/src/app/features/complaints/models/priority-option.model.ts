import { ComplaintPriority } from '../../../shared/enums/complaint-priority.enum';

export interface PriorityOption {
  value: ComplaintPriority;
  label: string;
  description: string;
  sla: string;
}