import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComplaintDetailsComponent } from '../../components/complaint-details/complaint-details.component';

import { ComplaintPriority } from '../../../../shared/enums/complaint-priority.enum';
import { ComplaintCategory } from '../../../../shared/enums/complaint-category.enum';
import { ComplaintStatus }   from '../../../../shared/enums/complaint-status.enum';

import { Complaint } from '../../../../shared/models/complaint.model';

import { CATEGORIES } from '../../../../shared/data/categories.data';
import { MOCK_COMPLAINTS } from '../../../../shared/data/mock-complaints.data';
import { ComplaintService } from '../../../complaints/services/complaint.service';

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-complaints-list-management',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DatePipe, ComplaintDetailsComponent],
  templateUrl: './complaints-list.component.html',
  styleUrl:    './complaints-list.component.scss'
})
export class ComplaintsListComponent implements OnInit {

  Math = Math;

  /* ── STATE ────────────────────────────────────── */

  complaints: Complaint[] = [];
  filtered:   Complaint[] = [];
  paginated:  Complaint[] = [];
  loading = true;

  detail: Complaint | null = null;

  search        = '';
  filterStatus  = '';
  filterPrio    = '';
  sortBy        = 'date_desc';
  activeStatus: ComplaintStatus | 'priorite' | 'traitees' | null = null;
  searchFocused = false;

  /* ── PAGINATION ───────────────────────────────── */

  page     = 1;
  pageSize = 5;

  get totalPages() { return Math.ceil(this.filtered.length / this.pageSize); }
  get pageNums()   { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }

  agentName    = ''; 
  agentInitials = '';

  readonly categories       = CATEGORIES;
  readonly ComplaintStatus  = ComplaintStatus;
  constructor( private complaintService:ComplaintService) {}


  ngOnInit(): void {
    this.agentName = localStorage.getItem('user_full_name') || '';
      const names = this.agentName.split(' ');
     this.agentInitials =
         names
        .map(n => n.charAt(0))
        .join('')
        .substring(0, 2)
        .toUpperCase();

   this.complaintService
    .getAssignedComplaints()
    .subscribe({

        next: complaints => {
            console.log('Assigned complaints:', complaints);
            
            this.complaints = complaints;

            this.refresh();

            this.loading = false;

        },

        error: err => {

            console.error(err);

            this.loading = false;

        }

    });
  }
   
  /* ── FILTERS ──────────────────────────────────── */

  setStatus(s: ComplaintStatus | null): void {
    this.activeStatus = s;
    this.filterStatus = s ?? '';
    this.page = 1;
    this.refresh();
  }

  setPrioFilter(): void {
    this.activeStatus = 'priorite';
    this.page = 1;
    this.refresh();
  }

  setTraiteesFilter(): void {
    this.activeStatus = 'traitees';
    this.page = 1;
    this.refresh();
  }

  resetFilters(): void {
    this.search = this.filterStatus = this.filterPrio = '';
    this.activeStatus = null;
    this.page = 1;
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
    this.repaginate();
  }

  private pw(p: ComplaintPriority): number {
    return { critique: 3, urgente: 2, normale: 1 }[p];
  }

  private repaginate(): void {
    const s = (this.page - 1) * this.pageSize;
    this.paginated = this.filtered.slice(s, s + this.pageSize);
  }

  goPage(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
    this.repaginate();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  count(s: ComplaintStatus): number {
    return this.complaints.filter(c => c.status === s).length;
  }

  countHighPrio(): number {
    return this.complaints.filter(c => c.priority === 'critique' || c.priority === 'urgente').length;
  }

  /* ── DETAIL ───────────────────────────────────── */

  openDetail(item: Complaint): void {
    this.loading = true;

    this.complaintService
        .getComplaintDetails(item.id)
        .subscribe({

            next: complaint => {

                this.detail = complaint;

                this.loading = false;
                console.log('Complaint details:', complaint);

            },

            error: err => {

                console.error(err);

                this.loading = false;

            }

        });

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