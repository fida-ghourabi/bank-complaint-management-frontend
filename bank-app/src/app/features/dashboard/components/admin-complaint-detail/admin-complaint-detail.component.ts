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
import { AGENTS }             from '../../../complaint-management/data/agents.data';
import { TRANSFERT }          from '../../../complaint-management/data/Transfert.data';

/* ── Note interne : propre à l'admin, jamais envoyée au client ── */
interface InternalNote {
  author: string;
  date:   Date;
  text:   string;
}

@Component({
  selector:    'app-admin-complaint-detail',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './admin-complaint-detail.component.html',
  styleUrl:    './admin-complaint-detail.component.scss'
})
export class AdminComplaintDetailComponent implements OnChanges {

  /** La réclamation consultée par l'administrateur */
  @Input() complaint!: Complaint;

  /** Emis quand l'admin clique "Retour à la liste" */
  @Output() close = new EventEmitter<void>();

  /** Emis à chaque modification (réassignation, priorité, statut forcé…) pour synchroniser la liste */
  @Output() complaintUpdated = new EventEmitter<Complaint>();

  readonly ComplaintStatus = ComplaintStatus;
  readonly categories: CategoryOption[] = CATEGORIES;
  readonly agents    = AGENTS;
  readonly transfert = TRANSFERT;
  readonly allStatuses = [
    ComplaintStatus.OUVERTE,
    ComplaintStatus.ENCOURS,
    ComplaintStatus.RESOLUE,
    ComplaintStatus.CLOTUREE,
    ComplaintStatus.REJETEE
  ];

  private readonly normalFlow  = NORMALFLOW;
  private readonly statusOrder = STATUS_ORDER;

  adminName     = 'Amine Cherni';
  adminInitials = 'AC';

  /* notes internes stockées localement par référence de dossier, jamais visibles du client */
  private notesByRef: Record<string, InternalNote[]> = {};
  noteText = '';

  overrideStatus: ComplaintStatus | '' = '';
  showOverrideConfirm = false;

  ngOnChanges(): void {
    this.noteText = '';
    this.overrideStatus = '';
    this.showOverrideConfirm = false;
  }

  get clientInitial(): string {
    return (this.complaint.clientName ?? '?').charAt(0).toUpperCase();
  }

  get internalNotes(): InternalNote[] {
    return this.notesByRef[this.complaint.reference] ?? [];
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

  reassign(agent: string | null): void {
    this.complaint.assignedTo = agent ?? undefined;
    this.complaintUpdated.emit(this.complaint);
  }

  transfer(service: string | null): void {
    this.complaint.transfertTo = service ?? undefined;
    this.complaintUpdated.emit(this.complaint);
  }

  changePriority(p: ComplaintPriority): void {
    this.complaint.priority = p;
    this.complaintUpdated.emit(this.complaint);
  }

  askOverrideStatus(s: ComplaintStatus | ''): void {
    this.overrideStatus = s;
    this.showOverrideConfirm = !!s && s !== this.complaint.status;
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

  addNote(): void {
    if (!this.noteText.trim()) return;
    const ref = this.complaint.reference;
    if (!this.notesByRef[ref]) this.notesByRef[ref] = [];
    this.notesByRef[ref].unshift({
      author: this.adminName,
      date:   new Date(),
      text:   this.noteText.trim()
    });
    this.noteText = '';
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