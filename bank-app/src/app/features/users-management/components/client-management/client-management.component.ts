import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComplaintStatus } from '../../../../shared/enums/complaint-status.enum';
import { Complaint }       from '../../../../shared/models/complaint.model';
import { MOCK_COMPLAINTS } from '../../../../shared/data/mock-complaints.data';

import { MOCK_CLIENTS } from '../../data/mock-clients.data';
import { UserStatus }   from '../../enums/user-status.enum';
import { ClientUser }   from '../../../../shared/models/client-user.model';
import { ClientVM }     from '../../models/client-vm.model';

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-client-management',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DatePipe],
  templateUrl: './client-management.component.html',
  styleUrl:    './client-management.component.scss'
})
export class ClientManagementComponent implements OnInit {

  Math = Math;

  readonly UserStatus = UserStatus;

  complaints: Complaint[] = [];
  clients:    ClientUser[] = [];
  clientsVM:  ClientVM[]   = [];

  filteredClients:  ClientVM[] = [];
  paginatedClients: ClientVM[] = [];

  page     = 1;
  pageSize = 6;

  loading = true;

  search        = '';
  filterStatus  = '';
  searchFocused = false;

  clientDetail: ClientVM | null = null;

  get totalPages(): number {
    return Math.ceil(this.filteredClients.length / this.pageSize) || 1;
  }

  get pageNums(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.complaints = MOCK_COMPLAINTS;
      this.clients    = MOCK_CLIENTS;
      this.buildViewModels();
      this.refresh();
      this.loading = false;
    }, 600);
  }

  /* ── VIEW MODEL ───────────────────────────────── */

  private buildViewModels(): void {
    this.clientsVM = this.clients.map(cl => {
      const own  = this.complaints.filter(c => c.clientName === cl.name);
      const open = own.filter(c => c.status !== ComplaintStatus.CLOTUREE && c.status !== ComplaintStatus.REJETEE).length;
      return {
        ...cl,
        complaintsCount: own.length,
        openCount:       open
      };
    });
  }

  /* ── FILTRES & PAGINATION ─────────────────────── */

  resetFilters(): void {
    this.search = this.filterStatus = '';
    this.page = 1;
    this.refresh();
  }

  refresh(resetPage: boolean = true): void {
    const t = this.search.toLowerCase().trim();

    let list = [...this.clientsVM];
    if (t) list = list.filter(c =>
      c.name.toLowerCase().includes(t)         ||
      c.numeroClient.toLowerCase().includes(t) ||
      c.cin.toLowerCase().includes(t)          ||
      c.email.toLowerCase().includes(t)
    );
    if (this.filterStatus) list = list.filter(c => c.status === this.filterStatus);
    this.filteredClients = list.sort((a, b) => b.complaintsCount - a.complaintsCount);

    if (resetPage) this.page = 1;
    if (this.page > this.totalPages) this.page = this.totalPages;
    this.repaginate();
  }

  private repaginate(): void {
    const start = (this.page - 1) * this.pageSize;
    this.paginatedClients = this.filteredClients.slice(start, start + this.pageSize);
  }

  goPage(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
    this.repaginate();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── KPIS ─────────────────────────────────────── */

  clientCount(status?: UserStatus): number {
    return status ? this.clientsVM.filter(c => c.status === status).length : this.clientsVM.length;
  }

  /* ── ACTIONS CLIENT ───────────────────────────── */

  openClientDetail(c: ClientVM): void {
    this.clientDetail = c;
  }

  closeClientDetail(): void {
    this.clientDetail = null;
  }

  clientComplaints(c: ClientVM): Complaint[] {
    return this.complaints.filter(comp => comp.clientName === c.name);
  }

  toggleClientStatus(c: ClientVM): void {
    const idx = this.clients.findIndex(x => x.id === c.id);
    if (idx === -1) return;
    this.clients[idx].status = this.clients[idx].status === UserStatus.BLOQUE ? UserStatus.ACTIF : UserStatus.BLOQUE;
    this.buildViewModels();
    this.refresh(false);
    if (this.clientDetail?.id === c.id) {
      this.clientDetail = this.clientsVM.find(x => x.id === c.id) ?? null;
    }
  }

  /* ── HELPERS ──────────────────────────────────── */

  statusLabel(s: UserStatus): string {
    return { actif: 'Actif', inactif: 'Inactif', bloque: 'Bloqué' }[s];
  }

  statusIcon(s: UserStatus): string {
    return { actif: 'ti-circle-check', inactif: 'ti-circle-minus', bloque: 'ti-lock' }[s];
  }
}