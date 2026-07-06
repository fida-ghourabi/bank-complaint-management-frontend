import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComplaintStatus } from '../../../../shared/enums/complaint-status.enum';
import { Complaint }       from '../../../../shared/models/complaint.model';
import { MOCK_COMPLAINTS } from '../../../../shared/data/mock-complaints.data';

import { MOCK_CLIENTS} from '../../data/mock-clients.data';
import { MOCK_AGENTS} from '../../data/mock-agents.data';
import { UserStatus } from '../../enums/user-status.enum';
import { AgentUser } from '../../../../shared/models/agent-user.model';
import { ClientUser } from '../../../../shared/models/client-user.model';
import { AgentVM } from '../../models/agent-vm.model';
import { ClientVM} from '../../models/client-vm.model';

/* ── TYPES LOCAUX ─────────────────────────────────── */









type Tab = 'agents' | 'clients';
type AgentModal  = 'add' | 'edit' | null;

const DAY = 86_400_000;
const ago = (days: number): Date => new Date(Date.now() - days * DAY);

/* ── MOCK DATA (à remplacer par un appel API) ──────── */




/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-users-management',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DatePipe],
  templateUrl: './users-management.component.html',
  styleUrl:    './users-management.component.scss'
})
export class UsersManagementComponent implements OnInit {

  Math = Math;

  activeTab: Tab = 'agents';
  readonly UserStatus = UserStatus;
  complaints: Complaint[] = [];
  agents:  AgentUser[]  = [];
  clients: ClientUser[] = [];

  agentsVM:  AgentVM[]  = [];
  clientsVM: ClientVM[] = [];

  filteredAgents:  AgentVM[]  = [];
  filteredClients: ClientVM[] = [];

  paginatedAgents:  AgentVM[]  = [];
  paginatedClients: ClientVM[] = [];

  page     = 1;
  pageSize = 6;

  loading = true;

  search        = '';
  filterStatus  = '';
  searchFocused = false;

  adminName     = 'Amine Cherni';
  adminInitials = 'AC';
  
  agentModal: AgentModal = null;
  editingAgent: AgentVM | null = null;
  form = { name: '', email: '', phone: '' };

  clientDetail: ClientVM | null = null;

  get currentTotal(): number {
    return this.activeTab === 'agents' ? this.filteredAgents.length : this.filteredClients.length;
  }

  get totalPages(): number {
    return Math.ceil(this.currentTotal / this.pageSize) || 1;
  }

  get pageNums(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.complaints = MOCK_COMPLAINTS;
      this.agents  = MOCK_AGENTS;
      this.clients = MOCK_CLIENTS;
      this.buildViewModels();
      this.refresh();
      this.loading = false;
    }, 600);
  }

  /* ── VIEW MODELS ──────────────────────────────── */

  private buildViewModels(): void {
    this.agentsVM = this.agents.map(a => {
      const own      = this.complaints.filter(c => c.assignedTo === a.name);
      const enCours  = own.filter(c => c.status === ComplaintStatus.ENCOURS).length;
      const traitees = own.filter(c => c.status === ComplaintStatus.RESOLUE || c.status === ComplaintStatus.CLOTUREE).length;
      return {
        ...a,
        assignedCount:  own.length,
        enCoursCount:   enCours,
        traiteesCount:  traitees,
        tauxResolution: own.length ? Math.round((traitees / own.length) * 100) : 0
      };
    });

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

  /* ── TABS & FILTERS ───────────────────────────── */

  setTab(t: Tab): void {
    this.activeTab = t;
    this.search = this.filterStatus = '';
    this.page = 1;
    this.refresh();
  }

  resetFilters(): void {
    this.search = this.filterStatus = '';
    this.page = 1;
    this.refresh();
  }

  refresh(resetPage: boolean = true): void {
    const t = this.search.toLowerCase().trim();

    if (this.activeTab === 'agents') {
      let list = [...this.agentsVM];
      if (t) list = list.filter(a =>
        a.name.toLowerCase().includes(t) ||
        a.email.toLowerCase().includes(t) ||
        a.phone.includes(t)
      );
      if (this.filterStatus) list = list.filter(a => a.status === this.filterStatus);
      this.filteredAgents = list.sort((a, b) => b.assignedCount - a.assignedCount);
    } else {
      let list = [...this.clientsVM];
      if (t) list = list.filter(c =>
        c.name.toLowerCase().includes(t)         ||
        c.numeroClient.toLowerCase().includes(t) ||
        c.cin.toLowerCase().includes(t)          ||
        c.email.toLowerCase().includes(t)
      );
      if (this.filterStatus) list = list.filter(c => c.status === this.filterStatus);
      this.filteredClients = list.sort((a, b) => b.complaintsCount - a.complaintsCount);
    }

    if (resetPage) this.page = 1;
    if (this.page > this.totalPages) this.page = this.totalPages;
    this.repaginate();
  }

  private repaginate(): void {
    const start = (this.page - 1) * this.pageSize;
    this.paginatedAgents  = this.filteredAgents.slice(start, start + this.pageSize);
    this.paginatedClients = this.filteredClients.slice(start, start + this.pageSize);
  }

  goPage(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
    this.repaginate();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── KPIS ─────────────────────────────────────── */

  agentCount(status?: UserStatus): number {
    return status ? this.agentsVM.filter(a => a.status === status).length : this.agentsVM.length;
  }

  clientCount(status?: UserStatus): number {
    return status ? this.clientsVM.filter(c => c.status === status).length : this.clientsVM.length;
  }

  avgLoad(): number {
    const actifs = this.agentsVM.filter(a => a.status === 'actif');
    if (!actifs.length) return 0;
    return Math.round(actifs.reduce((s, a) => s + a.assignedCount, 0) / actifs.length * 10) / 10;
  }

  /* ── AGENT ACTIONS ────────────────────────────── */

  openAddAgent(): void {
    this.form = { name: '', email: '', phone: '' };
    this.editingAgent = null;
    this.agentModal = 'add';
  }

  openEditAgent(a: AgentVM): void {
    this.form = { name: a.name, email: a.email, phone: a.phone };
    this.editingAgent = a;
    this.agentModal = 'edit';
  }

  closeAgentModal(): void {
    this.agentModal = null;
    this.editingAgent = null;
  }

  saveAgent(): void {
    if (!this.form.name.trim() || !this.form.email.trim()) return;

    if (this.agentModal === 'edit' && this.editingAgent) {
      const idx = this.agents.findIndex(a => a.id === this.editingAgent!.id);
      if (idx !== -1) {
        this.agents[idx] = {
          ...this.agents[idx],
          name:  this.form.name.trim(),
          email: this.form.email.trim(),
          phone: this.form.phone.trim()
        };
      }
    } else {
      const initials = this.form.name.trim().split(' ').map(p => p.charAt(0)).join('').slice(0, 2).toUpperCase();
      this.agents.push({
        id:         'AG-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
        name:       this.form.name.trim(),
        initials,
        email:      this.form.email.trim(),
        phone:      this.form.phone.trim(),
        status:     UserStatus.ACTIF,
        dateJoined: new Date()
      });
    }

    this.buildViewModels();
    this.refresh(false);
    this.closeAgentModal();
  }

  toggleAgentStatus(a: AgentVM): void {
    const idx = this.agents.findIndex(x => x.id === a.id);
    if (idx === -1) return;
    this.agents[idx].status = this.agents[idx].status === UserStatus.ACTIF ? UserStatus.INACTIF : UserStatus.ACTIF;
    this.buildViewModels();
    this.refresh(false);
  }

  /* ── CLIENT ACTIONS ──────────────────────────── */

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