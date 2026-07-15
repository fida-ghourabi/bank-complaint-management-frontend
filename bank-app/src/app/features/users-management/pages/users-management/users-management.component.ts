import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MOCK_AGENTS } from '../../data/mock-agents.data';
import { MOCK_CLIENTS } from '../../data/mock-clients.data';

import { AgentManagementComponent } from '../../components/agent-management/agent-management.component';
import { ClientManagementComponent } from '../../components/client-management/client-management.component';

type Tab = 'agents' | 'clients';

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-users-management',
  standalone:  true,
  imports:     [CommonModule, AgentManagementComponent, ClientManagementComponent],
  templateUrl: './users-management.component.html',
  styleUrl:    './users-management.component.scss'
})
export class UsersManagementComponent {

  activeTab: Tab = 'agents';

  adminName     = 'Amine Cherni';
  adminInitials = 'AC';

  // Comptes globaux utilisés uniquement pour les pastilles des onglets.
  // La logique métier (filtres, pagination, KPIs détaillés) vit dans
  // chaque composant enfant.
  readonly agentsTotal  = MOCK_AGENTS.length;
  readonly clientsTotal = MOCK_CLIENTS.length;

  setTab(t: Tab): void {
    this.activeTab = t;
  }
}