import { ThreadMessage } from './thread-message.model';
import { ComplaintPriority } from '../enums/complaint-priority.enum';
import { ComplaintCategory } from '../enums/complaint-category.enum';
import { ComplaintChannel } from '../enums/complaint-channel.enum';
import { ComplaintStatus } from '../enums/complaint-status.enum';
import { History } from '../models/history.model';

export interface Complaint {
  id:               string;
  reference:        string;
  category:         ComplaintCategory;
  subcategory?:     string;
  subject:          string;
  description:      string;
  priority:         ComplaintPriority;
  status:           ComplaintStatus;
  channel?:         ComplaintChannel;
  account:          string;
  card?:            string;
  dateCreated:      Date;
  dateIncident?:    Date;
  timeIncident:    string;
  slaDueDate:       Date;
  history?:         History[];
  files:            number;
  financialAmount?: number;
  unread?:          boolean;
  closed?:          boolean;
  rejectionReason?: string;
  thread:           ThreadMessage[];
  clientName?: string;
  clientId?: string;
  cin: string;
  phone: string;
  email: string;
  numeroClient: string;
  assignedTo?: string;       // nom de l'agent
  transfertTo?: string;      // nom du service de transfert
}