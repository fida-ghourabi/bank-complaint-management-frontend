import { ComplaintCategory } from '../../enums/complaint-category.enum';
import { ComplaintPriority } from '../../enums/complaint-priority.enum';
import { ComplaintStatus } from '../../enums/complaint-status.enum';   


export interface ComplaintApiDto {

 id: string;

  referenceNumber: string;


  category: ComplaintCategory;

  subCategory: string;


  subject: string;

  description: string;


  priority: ComplaintPriority;

  status: ComplaintStatus;


  slaDueDate: string;


  clientId: string;

  clientName: string;


  assignedAgentId?: string;

  assignedAgentName?: string;


  createdAt: string;

  updatedAt?: string;


  unread: boolean;

}