import { Complaint } from '../models/complaint.model';
import { ComplaintDetailsApiDto } from '../models/api/complaint-details-api.model';
import { ComplaintStatus } from '../enums/complaint-status.enum';


export class ComplaintDetailsMapper {


static fromDto(dto: ComplaintDetailsApiDto): Complaint {


    return {


      // ======================
      // Complaint
      // ======================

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


      dateIncident: dto.incidentDate
        ? new Date(dto.incidentDate)
        : undefined,


      timeIncident: dto.incidentTime ?? '',



      // ======================
      // Account
      // ======================

      account:
        dto.account?.accountNumber ?? '',



      // ======================
      // Card
      // ======================

      card:
        dto.card?.maskedCardNumber,



      // ======================
      // Channel
      // ======================

      channel: dto.channel ?? undefined,



      // ======================
      // Attachments
      // ======================

        files:
        dto.attachments?.length ?? 0,


        attachments:
        (dto.attachments ?? []).map(att => ({

        id:att.id,

        fileName:att.fileName,

        downloadUrl:att.downloadUrl,

        contentType:att.contentType,

        fileSize:att.fileSize,

        createdAt:new Date(att.createdAt)

        })),



      financialAmount: dto.financialImpact ?? undefined,
        



      // ======================
      // Status flags
      // ======================

      unread:false,


      closed:
        dto.status === ComplaintStatus.CLOTUREE,



      rejectionReason:
        dto.rejectionReason,



      // ======================
      // Client
      // ======================

      clientId:
        dto.client.id,


      clientName:
        `${dto.client.firstName} ${dto.client.lastName}`,


      cin:
        dto.client.cin,


      phone:
        dto.client.phoneNumber,


      email:
        dto.client.email,


      numeroClient:
        dto.client.customerNumber,



      // ======================
      // Agent
      // ======================
      assignedAgentId: dto.assignedAgentId,
      assignedTo:
        dto.assignedAgentName,



      transfertTo:
        dto.transferTo,



      // ======================
      // History
      // ======================

      history: [],



      // ======================
      // Messages
      // ======================

thread:
  (dto.messages ?? [])
    .sort((a, b) =>
      new Date(a.createdAt).getTime()
      -
      new Date(b.createdAt).getTime()
    )
    .map(m => ({

      id: m.id,

      isAgent: m.isAgent,

      text: m.content,

      date: new Date(m.createdAt),

      attachments:
        (m.attachments ?? []).map(att => ({

          id: att.id,

          fileName: att.fileName,

          downloadUrl: att.downloadUrl,

          contentType: att.contentType,

          fileSize: att.fileSize,

          createdAt: new Date(att.createdAt)

        }))

    }))

    };


  }



  /**
   * Conversion Backend -> Frontend
   * Encours => En cours
   */
  private static mapStatus(
    status: ComplaintStatus | string
  ): ComplaintStatus {


    switch(status){


      case 'Ouverte':
      case 'OUVERTE':
        return ComplaintStatus.OUVERTE;


      case 'Encours':
      case 'ENCOURS':
        return ComplaintStatus.ENCOURS;


      case 'Résolue':
      case 'RESOLUE':
        return ComplaintStatus.RESOLUE;


      case 'Clôturée':
      case 'CLOTUREE':
        return ComplaintStatus.CLOTUREE;


      case 'Rejetée':
      case 'REJETEE':
        return ComplaintStatus.REJETEE;


      default:
        return status as ComplaintStatus;

    }

  }

}