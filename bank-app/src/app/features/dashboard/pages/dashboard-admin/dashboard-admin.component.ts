import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminComplaintDetailComponent } from '../../components/admin-complaint-detail/admin-complaint-detail.component';

import { ComplaintPriority } from '../../../../shared/enums/complaint-priority.enum';
import { ComplaintCategory } from '../../../../shared/enums/complaint-category.enum';
import { ComplaintStatus }   from '../../../../shared/enums/complaint-status.enum';

import { Complaint } from '../../../../shared/models/complaint.model';

import { CATEGORIES }      from '../../../../shared/data/categories.data';
import { MOCK_COMPLAINTS } from '../../../../shared/data/mock-complaints.data';

import { AgentStat }    from '../../models/agent-stat.model';
import { CategoryStat } from '../../models/category-stat.model';
import { FilterAdmin } from '../../enums/admin-filter.enum';
import { ComplaintService } from '../../../complaints/services/complaint.service';
/* ── TYPES LOCAUX ─────────────────────────────────── */





type AdminFilter =
  | ComplaintStatus
  | FilterAdmin
  | null;

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-dashboard-admin',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DatePipe, AdminComplaintDetailComponent],
  templateUrl: './dashboard-admin.component.html',
  styleUrl:    './dashboard-admin.component.scss'
})
export class DashboardAdminComponent implements OnInit {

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
  filterCat     = '';
  filterAgent   = '';
  sortBy        = 'date_desc';
  activeFilter: AdminFilter = null;
  searchFocused = false;

  page     = 1;
  pageSize = 4;

  adminName     = '';
  adminInitials = '';

  readonly categories      = CATEGORIES;
  readonly ComplaintStatus = ComplaintStatus;
  readonly FilterAdmin     = FilterAdmin;

  agentStats:    AgentStat[]    = [];
  categoryStats: CategoryStat[] = [];
  agentNames:    string[]       = [];


  constructor(
  private complaintService: ComplaintService
) {}

  get totalPages() { return Math.ceil(this.filtered.length / this.pageSize) || 1; }
  get pageNums()   { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }

ngOnInit(): void {

this.adminName = localStorage.getItem('user_full_name') || '';
  const names = this.adminName.split(' ');
  this.adminInitials =
         names
        .map(n => n.charAt(0))
        .join('')
        .substring(0, 2)
        .toUpperCase();

 this.loading = true;

 this.complaintService.getAllComplaints()
 .subscribe({
   next: (data)=>{

     this.complaints = data;
     console.log("Réclamations admin chargées", this.complaints); 
     this.buildAgentStats();
     this.buildCategoryStats();

     this.refresh();

     this.loading = false;
   },

   error:(err)=>{
     console.error(
       "Erreur chargement réclamations admin",
       err
     );

     this.loading=false;
   }

 });

}

  /* ── STATS BUILDERS ───────────────────────────── */

  private buildAgentStats(): void {
    const names = Array.from(
      new Set(this.complaints.map(c => c.assignedTo).filter((n): n is string => !!n))
    );
    this.agentNames = names;

    this.agentStats = names.map(name => {
      const own       = this.complaints.filter(c => c.assignedTo === name);
      const enCours    = own.filter(c => c.status === ComplaintStatus.ENCOURS).length;
      const resolues   = own.filter(c => c.status === ComplaintStatus.RESOLUE).length;
      const cloturees  = own.filter(c => c.status === ComplaintStatus.CLOTUREE).length;
      const rejetees   = own.filter(c => c.status === ComplaintStatus.REJETEE).length;
      const retard     = own.filter(c => this.isLate(c)).length;
      const traitees   = resolues + cloturees;
      const tauxResolution = own.length ? Math.round((traitees / own.length) * 100) : 0;

      return {
        name,
        initials: name.split(' ').map(p => p.charAt(0)).join('').slice(0, 2).toUpperCase(),
        total: own.length,
        enCours, resolues, cloturees, rejetees, retard,
        tauxResolution
      };
    }).sort((a, b) => b.total - a.total);
  }

  private buildCategoryStats(): void {
    const total = this.complaints.length || 1;
    this.categoryStats = this.categories.map(cat => {
      const count = this.complaints.filter(c => c.category === cat.value).length;
      return {
        value:   cat.value,
        label:   cat.label,
        icon:    this.catIcon(cat.value),
        count,
        percent: Math.round((count / total) * 100)
      };
    }).filter(s => s.count > 0)
      .sort((a, b) => b.count - a.count);
  }

  /* ── FILTERS ──────────────────────────────────── */

  setFilter(f: AdminFilter): void {
    this.activeFilter = f;
    this.filterStatus = (f && f !== FilterAdmin.RETARD && f !== FilterAdmin.NON_ASSIGNEES) ? f : '';
    this.page = 1;
    this.refresh();
  }

  resetFilters(): void {
    this.search = this.filterStatus = this.filterPrio = this.filterCat = this.filterAgent = '';
    this.activeFilter = null;
    this.page = 1;
    this.refresh();
  }

  refresh(): void {
    let list = [...this.complaints];

    if (this.activeFilter === FilterAdmin.RETARD) {
      list = list.filter(c => this.isLate(c));
    } else if (this.activeFilter === FilterAdmin.NON_ASSIGNEES) {
      list = list.filter(c => !c.assignedTo);
    } else if (this.activeFilter) {
      list = list.filter(c => c.status === this.activeFilter);
    }

    if (this.filterStatus && this.activeFilter !== this.filterStatus) {
      list = list.filter(c => c.status === this.filterStatus);
    }

    const t = this.search.toLowerCase().trim();
    if (t) {
      list = list.filter(c =>
        c.reference.toLowerCase().includes(t)            ||
        c.subject.toLowerCase().includes(t)               ||
        (c.clientName ?? '').toLowerCase().includes(t)    ||
        (c.assignedTo ?? '').toLowerCase().includes(t)
      );
    }

    if (this.filterPrio)  list = list.filter(c => c.priority === this.filterPrio);
    if (this.filterCat)   list = list.filter(c => c.category === this.filterCat);
    if (this.filterAgent) list = list.filter(c => c.assignedTo === this.filterAgent);

    list.sort((a, b) => {
      if (this.sortBy === 'date_asc') return a.dateCreated.getTime() - b.dateCreated.getTime();
      if (this.sortBy === 'priority') return this.pw(b.priority) - this.pw(a.priority);
      if (this.sortBy === 'sla')      return a.slaDueDate.getTime() - b.slaDueDate.getTime();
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


  
  /* ── COUNTS ───────────────────────────────────── */

  count(s: ComplaintStatus): number {
    return this.complaints.filter(c => c.status === s).length;
  }

  countRetard(): number {
    return this.complaints.filter(c => this.isLate(c)).length;
  }

  countNonAssignees(): number {
    return this.complaints.filter(c => !c.assignedTo).length;
  }

  /* ── DETAIL ───────────────────────────────────── */

  openDetail(item: Complaint): void {
    
 this.complaintService
 .getComplaintDetails(item.id)
 .subscribe({

   next:(detail)=>{

     this.detail = detail;
     console.log("Détail plainte chargé", this.detail);
     window.scrollTo({
       top:0,
       behavior:'smooth'
     });

   },

   error:(err)=>{
     console.error(
       "Erreur détail plainte",
       err
     );
   }

 });
  }

  closeDetail(): void {
    this.detail = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onComplaintUpdated(updated: Complaint): void {
    const idx = this.complaints.findIndex(c => c.reference === updated.reference);
    if (idx !== -1) this.complaints[idx] = updated;
    this.buildAgentStats();
    this.buildCategoryStats();
    this.refresh();
  }

  /* ── HELPERS ──────────────────────────────────── */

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