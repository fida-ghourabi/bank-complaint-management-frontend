import { ComplaintStatus } from "../enums/complaint-status.enum";

export const STATUS_ORDER: Record<ComplaintStatus, number> = {
  [ComplaintStatus.OUVERTE]: 0,
  [ComplaintStatus.ENCOURS]: 1,
  [ComplaintStatus.RESOLUE]: 2,
  [ComplaintStatus.CLOTUREE]: 3,
  [ComplaintStatus.REJETEE]: 4
};