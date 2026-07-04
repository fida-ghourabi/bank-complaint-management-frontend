import { ComplaintPriority } from "../../../shared/enums/complaint-priority.enum";

export const SLA_DAYS: Record<ComplaintPriority, number> = {
  [ComplaintPriority.NORMAL]: 5,
  [ComplaintPriority.URGENT]: 2,
  [ComplaintPriority.CRITICAL]: 1
};