import { ComplaintCategory } from '../../enums/complaint-category.enum';
import { ComplaintChannel } from '../../enums/complaint-channel.enum';
import { ComplaintPriority } from '../../enums/complaint-priority.enum';
import { ComplaintStatus } from '../../enums/complaint-status.enum';   
import { ComplaintTransferService } from '../../enums/complaint-transfer-service.enum';
import { AttachmentDto } from './attachment-api.model';
import { MessageDto } from './message-api.model';

export interface ComplaintDetailsApiDto {


id:string;

referenceNumber:string;

category:ComplaintCategory;

subCategory:string;

subject:string;

description:string;

status:ComplaintStatus;

priority:ComplaintPriority;

financialImpact:number;

channel:ComplaintChannel;

incidentDate:string;

incidentTime:string;


createdAt:string;

slaDueDate:string;


assignedAgentId?:string;

assignedAgentName?:string;


transferTo?:ComplaintTransferService;


rejectionReason?:string;



client:{
  id:string;
  customerNumber:string;
  cin:string;
  firstName:string;
  lastName:string;
  email:string;
  phoneNumber:string;
};



account:{
  id:string;
  accountNumber:string;
  type:string;
  balance:number;
};



card?:{
  id:string;
  maskedCardNumber:string;
  type:string;
  status:string;
};



attachments: AttachmentDto[];



messages:MessageDto[];


}