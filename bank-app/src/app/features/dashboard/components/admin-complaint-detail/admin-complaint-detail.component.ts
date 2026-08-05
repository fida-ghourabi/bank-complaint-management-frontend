import { Component, Input, Output, EventEmitter, OnChanges, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComplaintCategory } from '../../../../shared/enums/complaint-category.enum';
import { ComplaintPriority } from '../../../../shared/enums/complaint-priority.enum';
import { ComplaintStatus }   from '../../../../shared/enums/complaint-status.enum';
import { Complaint }         from '../../../../shared/models/complaint.model';
import { StepItem }          from '../../../../shared/models/step-item.model';
import { CategoryOption }    from '../../../../shared/models/category-option.model';
import { CATEGORIES }        from '../../../../shared/data/categories.data';
import { NORMALFLOW }        from '../../../../shared/constants/normalFlow.constants';
import { STATUS_ORDER }      from '../../../../shared/constants/statusOrder.constants';
import { AGENTS }             from '../../../complaint-management/data/agents.data';
import { TRANSFERT }          from '../../../complaint-management/data/Transfert.data';
import { ComplaintTransferService } from '../../../../shared/enums/complaint-transfer-service.enum';
import { Attachment } from '../../../../shared/models/attachment.model';
import { AttachmentService } from '../../../complaints/services/attachment.service';
import { MessageService } from '../../../complaints/services/message.service';
import { ComplaintService } from '../../../complaints/services/complaint.service';
import { Agent } from '../../../../shared/models/agent.model';
import { AgentService } from '../../../users-management/services/agent.service';



@Component({
  selector:    'app-admin-complaint-detail',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './admin-complaint-detail.component.html',
  styleUrl:    './admin-complaint-detail.component.scss'
})
export class AdminComplaintDetailComponent implements  OnInit, OnChanges {

  /** La réclamation consultée par l'administrateur */
  @Input() complaint!: Complaint;

  /** Emis quand l'admin clique "Retour à la liste" */
  @Output() close = new EventEmitter<void>();

  /** Emis à chaque modification (réassignation, priorité, statut forcé…) pour synchroniser la liste */
  @Output() complaintUpdated = new EventEmitter<Complaint>();

  readonly ComplaintStatus = ComplaintStatus;
  readonly categories: CategoryOption[] = CATEGORIES;
  readonly transfert = TRANSFERT;
  agents: Agent[] = [];
 

  private readonly normalFlow  = NORMALFLOW;
  private readonly statusOrder = STATUS_ORDER;

  adminName     = 'Amine Cherni';
  adminInitials = 'AC';


    rejectReason = '';

    showRejectModal = false;

allStatuses = [
  ComplaintStatus.OUVERTE,
  ComplaintStatus.ENCOURS,
  ComplaintStatus.RESOLUE,
  ComplaintStatus.CLOTUREE,
  ComplaintStatus.REJETEE
];

  overrideStatus: ComplaintStatus | '' = '';
  showOverrideConfirm = false;
   constructor(  private attachmentService:AttachmentService,private messageService:MessageService, private complaintService:ComplaintService, private agentService:AgentService) {}


   ngOnInit(): void {
    

    this.loadAgents();

  }

  loadAgents(): void {

    this.agentService.getAllAgents().subscribe({

      next: agents => {

        this.agents = agents;
        console.log('Agents chargés', agents);
      },

      error: err => {

        console.error(err);

      }

    });

}
  ngOnChanges(): void {
    this.overrideStatus = '';
    this.showOverrideConfirm = false;
  }

  get clientInitial(): string {
    return (this.complaint.clientName ?? '?').charAt(0).toUpperCase();
  }

 

  /* ── STEPS BUILDER ──────────────────────────── */

  getStepsFor(c: Complaint): StepItem[] {
    if (c.status === ComplaintStatus.REJETEE) {
      return [
        { label: 'Réclamation ouverte', done: true,  current: false, rejected: false },
        { label: 'Prise en charge',     done: true,  current: false, rejected: false },
        { label: 'Rejetée',             done: false, current: true,  rejected: true  }
      ];
    }
    const order = this.statusOrder[c.status];
    return this.normalFlow.map((label, i) => ({
      label,
      done:     i <= order,
      current:  i === order,
      rejected: false
    }));
  }

  /* ── ACTIONS ADMIN ──────────────────────────── */

 reassign(agentId: string | null): void {

  if (!agentId) {

    this.complaint.assignedAgentId = undefined;
    this.complaint.assignedTo = undefined;

    return;
  }

  this.complaintService
    .assignAgent(
      this.complaint.id,
      agentId
    )
    .subscribe({

      next: () => {

        const agent = this.agents.find(
          a => a.id === agentId
        );

        this.complaint.assignedAgentId = agentId;

        this.complaint.assignedTo =
          agent
            ? `${agent.firstName} ${agent.lastName}`
            : '';

        this.complaintUpdated.emit(
          this.complaint
        );

      },

      error: err => {

        console.error(
          'Erreur affectation agent',
          err
        );

      }

    });

}

 

  changeTransfer(
  service: ComplaintTransferService
): void {

  this.complaintService
    .transferComplaint(
      this.complaint.id,
      service
    )
    .subscribe({

      next: () => {

        this.complaint.transfertTo = service;

        this.complaintUpdated.emit(
          this.complaint
        );

      },

      error: err => {
        console.error(
          "Erreur transfert service",
          err
        );
      }

    });

}



  changePriority(p: ComplaintPriority): void {
 

      const oldPriority = this.complaint.priority;


      this.complaintService
        .changePriority(
          this.complaint.id,
          p
        )
        .subscribe({

          next: () => {


            this.complaint.priority = p;


            this.complaintUpdated.emit(
              this.complaint
            );


          },


          error: err => {


            console.error(
              'Erreur changement priorité',
              err
            );


            // rollback si erreur
            this.complaint.priority = oldPriority;


          }

        });


  }

askOverrideStatus(status: ComplaintStatus): void {


this.overrideStatus = status;



// si rejet => popup reason

if(status === ComplaintStatus.REJETEE){

  this.showRejectModal = true;

  return;

}


// sinon changement normal

this.updateStatus(status);


}

  confirmOverrideStatus(): void {
    if (!this.overrideStatus) return;
    this.complaint.status = this.overrideStatus;
    this.complaint.closed = [ComplaintStatus.CLOTUREE, ComplaintStatus.REJETEE].includes(this.overrideStatus);
    this.complaintUpdated.emit(this.complaint);
    this.showOverrideConfirm = false;
    this.overrideStatus = '';
  }

  cancelOverrideStatus(): void {
    this.showOverrideConfirm = false;
    this.overrideStatus = '';
  }

 downloadAttachment(att: Attachment): void {
  
    this.attachmentService
        .download(att.id)
        .subscribe({
  
          next: (blob) => {
  
            const url = window.URL.createObjectURL(blob);
  
            const link = document.createElement('a');
  
            link.href = url;
  
            link.download = att.fileName;
  
            link.click();
  
            window.URL.revokeObjectURL(url);
          },
  
          error: err => {
            console.error('Erreur téléchargement', err);
          }
  
        });
  
  }

  updateStatus(status: ComplaintStatus): void {

         console.log(
    "Changement status",
    status
    );
    this.complaintService
    .changeStatus(
      this.complaint.id,
      status
    )
      
    .subscribe({

    next:()=>{


    this.complaint.status = status;


    this.overrideStatus = '';

    console.log(
    "Status modifié",
    status
    );
   
      this.complaintUpdated.emit(
          this.complaint
        );

    },


    error:(err)=>{

    console.error(
    "Erreur changement status",
    err
    );

    }

    });


}
  
 confirmReject():void{


  if(!this.rejectReason.trim())
  return;



  this.complaintService
  .rejectComplaint(
  this.complaint.id,
  this.rejectReason
  )

  .subscribe({

  next:()=>{


  this.complaint.status =
  ComplaintStatus.REJETEE;



  this.complaint.rejectionReason =
  this.rejectReason;



  this.showRejectModal=false;


  this.rejectReason='';

  this.overrideStatus='';

  this.complaintUpdated.emit(
          this.complaint
        );

  },


  error:(err)=>{

  console.error(
  "Erreur rejet",
  err
  );


  }

  });


}


cancelReject():void{

this.showRejectModal=false;

this.rejectReason='';

this.overrideStatus='';

}





  /* ── HELPERS ────────────────────────────────── */

  isLate(c: Complaint): boolean {
    if ([ComplaintStatus.RESOLUE, ComplaintStatus.CLOTUREE, ComplaintStatus.REJETEE].includes(c.status)) return false;
    return new Date() > c.slaDueDate;
  }

  slaLabel(c: Complaint): string {
    if (c.status === ComplaintStatus.CLOTUREE) return 'Clôturée';
    if (c.status === ComplaintStatus.RESOLUE)  return 'Résolu';
    if (c.status === ComplaintStatus.REJETEE)  return 'Rejetée';
    const diff = c.slaDueDate.getTime() - Date.now();
    const days = Math.ceil(diff / 86_400_000);
    if (days < 0)   return `Retard ${Math.abs(days)}j`;
    if (days === 0) return `Échéance aujourd'hui`;
    return `${days}j restant${days > 1 ? 's' : ''}`;
  }

  prioLabel(p: ComplaintPriority): string {
    return { normale: 'Normale', urgente: 'Urgente', critique: 'Critique' }[p];
  }

  statusIcon(status: ComplaintStatus | string): string {
    const map: Record<string, string> = {
      'Ouverte':  'ti-mail-opened',
      'En cours': 'ti-loader',
      'Résolue':  'ti-circle-check',
      'Clôturée': 'ti-lock',
      'Rejetée':  'ti-ban'
    };
    return map[status] ?? 'ti-point';
  }

  catLabel(c: ComplaintCategory): string {
    return this.categories.find(x => x.value === c)?.label ?? c;
  }

  catIcon(c: ComplaintCategory): string {
    const map: Record<ComplaintCategory, string> = {
      carte:    'ti-credit-card',
      compte:   'ti-building-bank',
      virement: 'ti-transfer',
      credit:   'ti-receipt',
      paiement: 'ti-shopping-cart',
      digital:  'ti-device-mobile',
      agence:   'ti-map-pin',
      autre:    'ti-help-circle'
    };
    return map[c] ?? 'ti-folder';
  }
}