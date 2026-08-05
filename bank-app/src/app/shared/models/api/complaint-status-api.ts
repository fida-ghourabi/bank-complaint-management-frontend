import { ComplaintStatus } from "../../enums/complaint-status.enum";

export const ComplaintStatusApi: Record<ComplaintStatus, number> = {
  [ComplaintStatus.OUVERTE]: 1,
  [ComplaintStatus.ENCOURS]: 2,
  [ComplaintStatus.RESOLUE]: 3,
  [ComplaintStatus.CLOTUREE]: 4,
  [ComplaintStatus.REJETEE]: 5
};