import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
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
import { TRANSFERT }        from '../../data/Transfert.data';
import { MessageService } from '../../../complaints/services/message.service';
import { AttachmentService } from '../../../complaints/services/attachment.service';
import { Attachment } from '../../../../shared/models/attachment.model';
import { ComplaintService } from '../../../complaints/services/complaint.service';
import { ComplaintTransferService } from '../../../../shared/enums/complaint-transfer-service.enum';

type ModalType = 'resolve' | 'close' | 'reject' | null;

@Component({
  selector:    'app-complaint-details',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './complaint-details.component.html',
  styleUrl:    './complaint-details.component.scss'
})
export class ComplaintDetailsComponent implements OnChanges {

  /** La réclamation affichée et gérée par l'agent */
  @Input() complaint!: Complaint;

  /** Emis quand l'agent clique "Retour à la liste" */
  @Output() close = new EventEmitter<void>();

  /** Emis à chaque changement de statut/priorité, pour synchroniser la liste */
  @Output() statusChanged = new EventEmitter<Complaint>();

  readonly ComplaintStatus = ComplaintStatus;
  readonly categories: CategoryOption[] = CATEGORIES;
  readonly transfert = TRANSFERT;


  private readonly normalFlow  = NORMALFLOW;
  private readonly statusOrder = STATUS_ORDER;

  agentName     = 'Sonia Rekik';
  agentInitials = 'SR';

  replyText = '';
  modal: ModalType = null;
  modalNote = '';
  selectedFiles:File[]=[];

   constructor(  private attachmentService:AttachmentService,private messageService:MessageService, private complaintService:ComplaintService) {}


  ngOnChanges(): void {
    this.replyText = '';
    this.modal = null;
    this.modalNote = '';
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

  /* ── AGENT ACTIONS ──────────────────────────── */

takeCharge(): void {

  this.complaintService
    .changeStatus(
      this.complaint.id,
      ComplaintStatus.ENCOURS
    )
    .subscribe({

      next: () => {

        this.complaint.status = ComplaintStatus.ENCOURS;

        this.statusChanged.emit(this.complaint);

      },

      error: err => console.error(err)

    });

}

  openModal(type: Exclude<ModalType, null>): void {
    this.modal = type;
    this.modalNote = '';
  }

  closeModal(): void {
    this.modal = null;
    this.modalNote = '';
  }

  resolveComplaint(): void {

    this.complaintService
      .changeStatus(
        this.complaint.id,
        ComplaintStatus.RESOLUE
      )
      .subscribe({

        next: () => {

          this.complaint.status = ComplaintStatus.RESOLUE;

          this.statusChanged.emit(this.complaint);

          this.closeModal();

        },

        error: err => console.error(err)

      });

  }

closeComplaint(): void {

  this.complaintService
    .changeStatus(
      this.complaint.id,
      ComplaintStatus.CLOTUREE
    )
    .subscribe({

      next: () => {

        this.complaint.status = ComplaintStatus.CLOTUREE;
        this.complaint.closed = true;

        this.statusChanged.emit(this.complaint);

        this.closeModal();

      },

      error: err => console.error(err)

    });

}

rejectComplaint(): void {

  if (!this.modalNote.trim()) {
    return;
  }

  this.complaintService
    .rejectComplaint(
      this.complaint.id,
      this.modalNote
    )
    .subscribe({

      next: () => {

        this.complaint.status = ComplaintStatus.REJETEE;
        this.complaint.closed = true;
        this.complaint.rejectionReason = this.modalNote;

        this.statusChanged.emit(this.complaint);

        this.closeModal();

      },

      error: err => console.error(err)

    });

}

changePriority(
  p: ComplaintPriority
): void {


  const oldPriority = this.complaint.priority;


  this.complaintService
    .changePriority(
      this.complaint.id,
      p
    )
    .subscribe({

      next: () => {


        this.complaint.priority = p;


        this.statusChanged.emit(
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

        this.statusChanged.emit(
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
  
  
  onFilesSelected(event:any){
  
  
  const files =
  event.target.files;
  
  
  this.selectedFiles =
  Array.from(files);
  
  
  }

  removeFile(index: number): void {

  this.selectedFiles.splice(index,1);

}

  /* ── REPLY ──────────────────────────────────── */

  sendReply(): void {

    if(!this.replyText.trim())
    return;



    this.messageService
    .createMessage(
    this.complaint.id,
    this.replyText,
    this.selectedFiles
    )
    .subscribe({

    next:(message)=>{

    console.log('Message créé', message);

    this.complaint.thread.push({

    isAgent:true,

    text:message.content,

    date:new Date(message.createdAt),

    attachments:
    message.attachments ?? []

    });


    this.replyText='';

    this.selectedFiles=[];



    },


    error:(err)=>{

    console.error(
    "Erreur création message",
    err
    );

    }


});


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