import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComplaintStatus } from '../../../../shared/enums/complaint-status.enum';
import { Complaint }       from '../../../../shared/models/complaint.model';

import { UserStatus }  from '../../enums/user-status.enum';
import { AgentUser }   from '../../../../shared/models/agent-user.model';
import { AgentVM }     from '../../models/agent-vm.model';
import { AgentService } from '../../services/agent.service';
import { Agent } from '../../../../shared/models/agent.model';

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

  private backendAgents: Agent[] = [];

  constructor(
  private agentService: AgentService
  ){}

  get totalPages(): number {
    return Math.ceil(this.filteredAgents.length / this.pageSize) || 1;
  }

  get pageNums(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  ngOnInit(): void {


    this.agentService
    .getAllAgents()
    .subscribe({

    next: agents => {
    console.log("Agents chargés", agents
    );
    this.backendAgents = agents;

  this.agents = agents.map(a => ({
    id: a.id,
    name: `${a.firstName} ${a.lastName}`,
    initials: `${a.firstName[0]}${a.lastName[0]}`.toUpperCase(),
    email: a.email,
    phone: a.phoneNumber,
    status: a.status === 'actif'
      ? UserStatus.ACTIF
      : UserStatus.INACTIF,
    dateJoined: new Date(a.createdAt)
  }));

  this.buildViewModels();

  this.refresh();

  this.loading = false;


    },


    error:err=>{

    console.error(
    "Erreur chargement agents",
    err
    );

    this.loading=false;

    }


    });
  }

  /* ── VIEW MODEL ───────────────────────────────── */

  private buildViewModels(): void {
  this.agentsVM = this.agents.map(agent => {

    const backend = this.backendAgents.find(x => x.id === agent.id);

    return {

      ...agent,

      assignedCount: backend?.assignedComplaints ?? 0,

      enCoursCount: backend?.inProgressComplaints ?? 0,

      tauxResolution: Math.round(backend?.resolutionRate ?? 0)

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
      if (!this.form.name.trim() || !this.form.email.trim()) {
    return;
  }

  const names = this.form.name.trim().split(' ');

  const request = {
    firstName: names[0],
    lastName: names.slice(1).join(' '),
    email: this.form.email,
    phoneNumber: this.form.phone
  };


  // ============================
  // MODE MODIFICATION
  // ============================
  if (this.editingAgent) {

    console.log(
      'Modification agent:',
      this.editingAgent.id,
      request
    );


    this.agentService.updateAgent(
      this.editingAgent.id,
      request
    )
    .subscribe({

      next: () => {

        console.log(
          "Agent modifié avec succès"
        );

        this.closeAgentModal();

        this.ngOnInit();

      },

      error: err => {

        console.error(
          "Erreur modification agent",
          err
        );

      }

    });


    return;
  }



  // ============================
  // MODE AJOUT
  // ============================

  console.log(
    'Création agent:',
    request
  );


  this.agentService.createAgent(request)
  .subscribe({

    next: created => {

      alert(
        `Agent créé.\n\nMot de passe temporaire : ${created.temporaryPassword}`
      );

      this.closeAgentModal();

      this.ngOnInit();

    },

    error: err => {

      console.error(
        "Erreur création agent",
        err
      );

    }

  });

  }

  toggleAgentStatus(agent: AgentVM): void {
 const newStatus =
 agent.status === UserStatus.ACTIF
 ?
 UserStatus.INACTIF
 :
 UserStatus.ACTIF;

 console.log(
  `Changement statut agent ${agent.name} (${agent.id}) : ${agent.status} -> ${newStatus}`
 );


 this.agentService.updateStatus(
   agent.id,
   newStatus
 )
 .subscribe({

   next:()=>{


    agent.status=newStatus;


    this.refresh(false);


   },


   error:(err)=>{

    console.error(
     "Erreur modification statut",
     err
    );

   }

 });


}
  

  /* ── HELPERS ──────────────────────────────────── */

  statusLabel(s: UserStatus): string {
    return { actif: 'Actif', inactif: 'Inactif', bloque: 'Bloqué' }[s];
  }

  statusIcon(s: UserStatus): string {
    return { actif: 'ti-circle-check', inactif: 'ti-circle-minus', bloque: 'ti-lock' }[s];
  }
}