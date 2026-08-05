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
import { ClientService } from '../../services/client.service';
import { mapComplaintStatus } from '../../../../shared/mappers/complaint-status.mapper';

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
  private backendClientDetails: any = null;
  constructor(
  private clientService:ClientService
  ){}

  get totalPages(): number {
    return Math.ceil(this.filteredClients.length / this.pageSize) || 1;
  }

  get pageNums(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

ngOnInit(): void {


this.clientService
.getAllClients()
.subscribe({

next: clients => {


console.log(
"Clients chargés",
clients
);



this.clients = clients.map(c => ({

id: c.id,

numeroClient: c.customerNumber,

name:
`${c.firstName} ${c.lastName}`,

initials:
`${c.firstName[0]}${c.lastName[0]}`,

cin: c.cin,

phone:'',

email:c.email,

status:
c.status.toLowerCase() as UserStatus,

dateCreated:
new Date(c.createdAt),

  // ajouter ces deux lignes
  totalComplaints: c.totalComplaints,

  openComplaints: c.openComplaints
}));


this.buildViewModels();

this.refresh();

this.loading=false;


},


error:err=>{

console.error(
"Erreur chargement clients",
err
);

this.loading=false;

}


});


}

  /* ── VIEW MODEL ───────────────────────────────── */

private buildViewModels(): void {

this.clientsVM = this.clients.map(cl => {

return {

...cl,

complaintsCount:
(cl as any).totalComplaints ?? 0,


openCount:
(cl as any).openComplaints ?? 0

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

  this.clientService
    .getClientById(c.id)
    .subscribe({

      next: detail => {

          this.backendClientDetails = {
            ...detail,

            complaints: detail.complaints.map((c:any)=>({

              ...c,

              status: mapComplaintStatus(c.status)

            }))

          };
                  console.log(
          "Détail client chargé",
          detail
        );

        this.clientDetail = {

          ...c,

          phone: detail.phoneNumber,

          dateCreated: new Date(detail.createdAt)

        };

      },

      error: err => {
        console.error(
          "Erreur chargement détail client",
          err
        );
      }

    });

}

  closeClientDetail(): void {
    this.clientDetail = null;
  }

clientComplaints(c: ClientVM): any[] {

  return this.backendClientDetails?.complaints ?? [];

}

 


   toggleClientStatus(c: ClientVM): void {
   const newStatus =
   c.status === UserStatus.ACTIF
   ?
   UserStatus.BLOQUE
   :
   UserStatus.ACTIF;
  
   console.log(
    `Changement statut client ${c.name} (${c.id}) : ${c.status} -> ${newStatus}`
   );
  
  
   this.clientService.updateStatus(
     c.id,
     newStatus
   )
   .subscribe({
  
     next:()=>{
  
  
      c.status=newStatus;
  
  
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