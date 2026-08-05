import { Complaint } from '../models/complaint.model';
import { ComplaintApiDto } from '../models/api/complaint-api.model';
import { ComplaintStatus } from '../enums/complaint-status.enum';

export class ComplaintMapper {


static fromDto(dto:ComplaintApiDto):Complaint {


return {


id: dto.id,


reference: dto.referenceNumber,


category: dto.category,


subcategory: dto.subCategory,


subject: dto.subject,


description: dto.description,


priority: dto.priority,


status: this.mapStatus(dto.status),


dateCreated: new Date(dto.createdAt),


slaDueDate: new Date(dto.slaDueDate),



// Pas disponible dans ComplaintDto
account: '',

card: undefined,


channel: undefined,


dateIncident: undefined,


timeIncident: '',



history: [],



files:0,


financialAmount:undefined,



unread:dto.unread,


closed:false,


rejectionReason:undefined,



thread:[],



clientId:dto.clientId,


clientName:dto.clientName,



cin:'',

phone:'',

email:'',

numeroClient:'',



assignedTo:dto.assignedAgentName,

assignedAgentId: dto.assignedAgentId,

transfertTo:undefined


};


}


private static mapStatus(status: string): ComplaintStatus {

    switch(status) {

      case 'Ouverte':
        return ComplaintStatus.OUVERTE;

      case 'Encours':
        return ComplaintStatus.ENCOURS;

      case 'Résolue':
        return ComplaintStatus.RESOLUE;

      case 'Clôturée':
        return ComplaintStatus.CLOTUREE;

      case 'Rejetée':
        return ComplaintStatus.REJETEE;

      default:
        return status as ComplaintStatus;
    }
  }

}
