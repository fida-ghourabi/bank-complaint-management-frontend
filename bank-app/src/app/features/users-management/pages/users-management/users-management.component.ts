import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MOCK_AGENTS } from '../../data/mock-agents.data';
import { MOCK_CLIENTS } from '../../data/mock-clients.data';

import { AgentManagementComponent } from '../../components/agent-management/agent-management.component';
import { ClientManagementComponent } from '../../components/client-management/client-management.component';
import { ClientService } from '../../services/client.service';
import { AgentService } from '../../services/agent.service';

type Tab = 'agents' | 'clients';

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-users-management',
  standalone:  true,
  imports:     [CommonModule, AgentManagementComponent, ClientManagementComponent],
  templateUrl: './users-management.component.html',
  styleUrl:    './users-management.component.scss'
})
export class UsersManagementComponent  implements OnInit{

  activeTab: Tab = 'agents';

  adminName     = '';
  adminInitials = '';
  agentsTotal = 0;
  clientsTotal = 0;
  // Comptes globaux utilisés uniquement pour les pastilles des onglets.
  // La logique métier (filtres, pagination, KPIs détaillés) vit dans
  // chaque composant enfant.
  

  constructor(
    private agentService: AgentService,
    private clientService: ClientService
  ) {}
  

    ngOnInit(): void {
      this.adminName = localStorage.getItem('user_full_name') || '';
    const names = this.adminName.split(' ');
    this.adminInitials =
         names
        .map(n => n.charAt(0))
        .join('')
        .substring(0, 2)
        .toUpperCase();

    this.agentService.getAllAgents().subscribe({
      next: agents => this.agentsTotal = agents.length
    });

    this.clientService.getAllClients().subscribe({
      next: clients => this.clientsTotal = clients.length
    });

  }

  setTab(t: Tab): void {
    this.activeTab = t;
  }

 
}