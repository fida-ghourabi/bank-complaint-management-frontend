import { ComplaintStatus } from '../enums/complaint-status.enum';


export interface History {
  status:      ComplaintStatus;
  date:         Date;
  by?:         string;
}