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
import { AGENTS }        from '../../data/agents.data';
import { TRANSFERT }        from '../../data/Transfert.data';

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
  readonly agents = AGENTS;
    readonly transfert = TRANSFERT;


  private readonly normalFlow  = NORMALFLOW;
  private readonly statusOrder = STATUS_ORDER;

  agentName     = 'Sonia Rekik';
  agentInitials = 'SR';

  replyText = '';
  modal: ModalType = null;
  modalNote = '';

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
    this.complaint.status = ComplaintStatus.ENCOURS;
    this.complaint.history?.unshift({ status: ComplaintStatus.ENCOURS, date: new Date(), by: this.agentName });
    this.complaint.thread.push({
      isAgent: true,
      text:    'Bonjour, votre réclamation a bien été prise en charge. Nous revenons vers vous dans les meilleurs délais.',
      date:    new Date()
    });
    this.statusChanged.emit(this.complaint);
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
    this.complaint.status = ComplaintStatus.RESOLUE;
    this.complaint.history?.unshift({ status: ComplaintStatus.RESOLUE, date: new Date(), by: this.agentName });
    this.complaint.thread.push({
      isAgent: true,
      text:    'Votre dossier a été traité et est maintenant marqué comme résolu. N\'hésitez pas à nous contacter si vous avez d\'autres questions.',
      date:    new Date()
    });
    this.statusChanged.emit(this.complaint);
    this.closeModal();
  }

  closeComplaint(): void {
    this.complaint.status = ComplaintStatus.CLOTUREE;
    this.complaint.closed = true;
    this.complaint.history?.unshift({ status: ComplaintStatus.CLOTUREE, date: new Date(), by: this.agentName });
    if (this.modalNote.trim()) {
      this.complaint.thread.push({ isAgent: true, text: this.modalNote.trim(), date: new Date() });
    }
    this.statusChanged.emit(this.complaint);
    this.closeModal();
  }

  rejectComplaint(): void {
    if (!this.modalNote.trim()) return;
    this.complaint.status          = ComplaintStatus.REJETEE;
    this.complaint.closed          = true;
    this.complaint.rejectionReason = this.modalNote.trim();
    this.complaint.history?.unshift({ status: ComplaintStatus.REJETEE, date: new Date(), by: this.agentName });
    this.complaint.thread.push({
      isAgent: true,
      text:    `Votre réclamation a été rejetée pour le motif suivant : ${this.modalNote.trim()}`,
      date:    new Date()
    });
    this.statusChanged.emit(this.complaint);
    this.closeModal();
  }

  changePriority(p: ComplaintPriority): void {
    this.complaint.priority = p;
    this.statusChanged.emit(this.complaint);
  }

  /* ── REPLY ──────────────────────────────────── */

  sendReply(): void {
    if (!this.replyText.trim()) return;
    this.complaint.thread.push({
      isAgent: true,
      text:    this.replyText.trim(),
      date:    new Date()
    });
    this.replyText = '';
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