import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComplaintStatus } from '../../../../shared/enums/complaint-status.enum';
import { Complaint }       from '../../../../shared/models/complaint.model';
import { MOCK_COMPLAINTS } from '../../../../shared/data/mock-complaints.data';

import { MOCK_AGENTS } from '../../data/mock-agents.data';
import { UserStatus }  from '../../enums/user-status.enum';
import { AgentUser }   from '../../../../shared/models/agent-user.model';
import { AgentVM }     from '../../models/agent-vm.model';

type AgentModal = 'add' | 'edit' | null;

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-agent-management',
  standalone:  true,
  imports:     [CommonModule, FormsModule],
  templateUrl: './agent-management.component.html',
  styleUrl:    './agent-management.component.scss'
})
export class AgentManagementComponent implements OnInit {

  Math = Math;

  readonly UserStatus = UserStatus;

  complaints: Complaint[] = [];
  agents:     AgentUser[] = [];
  agentsVM:   AgentVM[]   = [];

  filteredAgents:  AgentVM[] = [];
  paginatedAgents: AgentVM[] = [];

  page     = 1;
  pageSize = 6;

  loading = true;

  search        = '';
  filterStatus  = '';
  searchFocused = false;

  agentModal: AgentModal = null;
  editingAgent: AgentVM | null = null;
  form = { name: '', email: '', phone: '' };

  get totalPages(): number {
    return Math.ceil(this.filteredAgents.length / this.pageSize) || 1;
  }

  get pageNums(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.complaints = MOCK_COMPLAINTS;
      this.agents     = MOCK_AGENTS;
      this.buildViewModels();
      this.refresh();
      this.loading = false;
    }, 600);
  }

  /* ── VIEW MODEL ───────────────────────────────── */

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
  }

  /* ── FILTRES & PAGINATION ─────────────────────── */

  resetFilters(): void {
    this.search = this.filterStatus = '';
    this.page = 1;
    this.refresh();
  }

  refresh(resetPage: boolean = true): void {
    const t = this.search.toLowerCase().trim();

    let list = [...this.agentsVM];
    if (t) list = list.filter(a =>
      a.name.toLowerCase().includes(t) ||
      a.email.toLowerCase().includes(t) ||
      a.phone.includes(t)
    );
    if (this.filterStatus) list = list.filter(a => a.status === this.filterStatus);
    this.filteredAgents = list.sort((a, b) => b.assignedCount - a.assignedCount);

    if (resetPage) this.page = 1;
    if (this.page > this.totalPages) this.page = this.totalPages;
    this.repaginate();
  }

  private repaginate(): void {
    const start = (this.page - 1) * this.pageSize;
    this.paginatedAgents = this.filteredAgents.slice(start, start + this.pageSize);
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

  avgLoad(): number {
    const actifs = this.agentsVM.filter(a => a.status === 'actif');
    if (!actifs.length) return 0;
    return Math.round(actifs.reduce((s, a) => s + a.assignedCount, 0) / actifs.length * 10) / 10;
  }

  /* ── ACTIONS AGENT ────────────────────────────── */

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

  /* ── HELPERS ──────────────────────────────────── */

  statusLabel(s: UserStatus): string {
    return { actif: 'Actif', inactif: 'Inactif', bloque: 'Bloqué' }[s];
  }

  statusIcon(s: UserStatus): string {
    return { actif: 'ti-circle-check', inactif: 'ti-circle-minus', bloque: 'ti-lock' }[s];
  }
}