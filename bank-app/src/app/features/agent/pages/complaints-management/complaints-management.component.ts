import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComplaintDetailsComponent } from '../complaint-details/complaint-details.component';

import { ComplaintPriority } from '../../../complaints/enums/complaint-priority.enum';
import { ComplaintCategory } from '../../../complaints/enums/complaint-category.enum';
import { ComplaintStatus }   from '../../../complaints/enums/complaint-status.enum';

import { Complaint } from '../../../complaints/models/complaint.model';

import { CATEGORIES } from '../../../complaints/data/categories.data';
import { MOCK_COMPLAINTS } from '../../../complaints/data/mock-complaints.data';

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-complaints-management-management',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DatePipe, ComplaintDetailsComponent],
  templateUrl: './complaints-management.component.html',
  styleUrl:    './complaints-management.component.scss'
})
export class ComplaintsManagementComponent implements OnInit {

  /* ── STATE ────────────────────────────────────── */

  complaints: Complaint[] = [];
  filtered:   Complaint[] = [];
  loading = true;

  detail: Complaint | null = null;

  search        = '';
  filterStatus  = '';
  filterPrio    = '';
  sortBy        = 'date_desc';
  activeStatus: ComplaintStatus | 'priorite' | 'traitees' | null = null;
  searchFocused = false;

  agentName     = 'Sonia Rekik';
  agentInitials = 'SR';

  readonly categories       = CATEGORIES;
  readonly ComplaintStatus  = ComplaintStatus;

  ngOnInit(): void {
    setTimeout(() => {
      this.complaints = MOCK_COMPLAINTS;
      this.refresh();
      this.loading = false;
    }, 600);
  }

  /* ── FILTERS ──────────────────────────────────── */

  setStatus(s: ComplaintStatus | null): void {
    this.activeStatus = s;
    this.filterStatus = s ?? '';
    this.refresh();
  }

  setPrioFilter(): void {
    this.activeStatus = 'priorite';
    this.refresh();
  }

  setTraiteesFilter(): void {
    this.activeStatus = 'traitees';
    this.refresh();
  }

  resetFilters(): void {
    this.search = this.filterStatus = this.filterPrio = '';
    this.activeStatus = null;
    this.refresh();
  }

  refresh(): void {
    let list = [...this.complaints];

    if (this.activeStatus === 'priorite') {
      list = list.filter(c => c.priority === 'critique' || c.priority === 'urgente');
    } else if (this.activeStatus === 'traitees') {
      list = list.filter(c => c.status === ComplaintStatus.RESOLUE || c.status === ComplaintStatus.CLOTUREE);
    } else if (this.activeStatus) {
      list = list.filter(c => c.status === this.activeStatus);
    }

    if (this.filterStatus && this.activeStatus !== this.filterStatus) {
      list = list.filter(c => c.status === this.filterStatus);
    }

    const t = this.search.toLowerCase().trim();
    if (t) {
      list = list.filter(c =>
        c.reference.toLowerCase().includes(t) ||
        c.subject.toLowerCase().includes(t)   ||
        (c.clientName ?? '').toLowerCase().includes(t)
      );
    }

    if (this.filterPrio) list = list.filter(c => c.priority === this.filterPrio);

    list.sort((a, b) => {
      if (this.sortBy === 'date_asc') return a.dateCreated.getTime() - b.dateCreated.getTime();
      if (this.sortBy === 'priority') return this.pw(b.priority) - this.pw(a.priority);
      return b.dateCreated.getTime() - a.dateCreated.getTime();
    });

    this.filtered = list;
  }

  private pw(p: ComplaintPriority): number {
    return { critique: 3, urgente: 2, normale: 1 }[p];
  }

  count(s: ComplaintStatus): number {
    return this.complaints.filter(c => c.status === s).length;
  }

  countHighPrio(): number {
    return this.complaints.filter(c => c.priority === 'critique' || c.priority === 'urgente').length;
  }

  /* ── DETAIL ───────────────────────────────────── */

  openDetail(item: Complaint): void {
    this.detail = item;
  }

  closeDetail(): void {
    this.detail = null;
  }

  onStatusChanged(updated: Complaint): void {
    const idx = this.complaints.findIndex(c => c.reference === updated.reference);
    if (idx !== -1) this.complaints[idx] = updated;
    this.refresh();
  }

  /* ── HELPERS ──────────────────────────────────── */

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