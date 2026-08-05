import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
 import { AgentStats } from '../../models/agent-stats.model';

import { MOCK_STATS } from '../../data/mock-stats.data';
import { AgentUser } from '../../../../shared/models/agent-user.model';
import { MOCK_PROFILE } from '../../data/mock-profile-agent.data';
import { ProfileService } from '../../services/profile.service';








/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-agent-profile',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DatePipe],
  templateUrl: './agent-profile.component.html',
  styleUrl:    './agent-profile.component.scss'
})
export class AgentProfileComponent implements OnInit {

  loading = true;

  profile!: AgentUser;
  formProfile!: AgentUser;
  stats!: AgentStats;

  editMode = false;

  pwd = { current: '', next: '', confirm: '' };
  pwdError = '';
  pwdSuccess = false;

  saveSuccess = false;

  constructor(
 private profileService:ProfileService
){}

  get initials(): string {
    return (this.profile?.name ?? '?')
      .split(' ').map(p => p.charAt(0)).join('').slice(0, 2).toUpperCase();
  }

  ngOnInit(): void {
     this.profileService
    .getAgentProfile()
    .subscribe({

    next:(data)=>{


    this.profile={

    ...data,

    name:
    data.firstName + ' ' + data.lastName,

    phone:
    data.phoneNumber,

    poste:
    data.position,

    dateJoined:
    data.createdAt

    };


    this.stats={

    traitees:data.processedComplaints,

    enCours:data.inProgressComplaints,

    enRetard:data.overdueComplaints,

    tauxResolution:data.resolutionRate

    };


    this.loading=false;

    console.log("Agent profile reçu :", data);
    },


    error:(err)=>{

    console.error(
    "Erreur chargement profil agent",
    err
    );

    this.loading=false;

    }


    });


  }

  /* ── EDITION INFOS PERSONNELLES ───────────────── */

  startEdit(): void {
    this.formProfile = { ...this.profile };
    this.editMode = true;
    this.saveSuccess = false;
  }

  cancelEdit(): void {
    this.editMode = false;
  }

  saveProfile(): void {
    const names =
    this.formProfile.name.split(' ');



    const request={


    FirstName:
    names[0],


    LastName:
    names.slice(1).join(' '),


    Email:
    this.formProfile.email,


    PhoneNumber:
    this.formProfile.phone


    };

   console.log(request);
   
   console.log("ID envoyé :", this.profile.id);
   console.log(JSON.stringify(request));
    this.profileService
    .updateAgentProfile(
    this.profile.id,
    request
    )
    .subscribe({

    next:()=>{


    this.profile={
    ...this.formProfile
    };


    this.editMode=false;


    this.saveSuccess=true;


    },


    error:(err)=>{

    console.error(
    "Erreur update agent",
    err
    );

    }


    });

  }

  /* ── SECURITE / MOT DE PASSE ──────────────────── */

  savePwd(): void {
   
    this.pwdError = '';
    this.pwdSuccess = false;


    if(
      !this.pwd.current ||
      !this.pwd.next ||
      !this.pwd.confirm
    ){

      this.pwdError =
      'Merci de remplir tous les champs.';

      return;
    }



    if(this.pwd.next.length < 8){

      this.pwdError =
      'Le nouveau mot de passe doit contenir au moins 8 caractères.';

      return;
    }



    if(this.pwd.next !== this.pwd.confirm){

      this.pwdError =
      'La confirmation ne correspond pas au nouveau mot de passe.';

      return;
    }



    const request = {

      OldPassword:
      this.pwd.current,


      NewPassword:
      this.pwd.next,


      ConfirmPassword:
      this.pwd.confirm

    };



    console.log(
      "Change password request :",
      request
    );



    this.profileService
    .changeAgentPassword(request)
    .subscribe({

      next:()=>{


        this.pwdSuccess = true;


        this.pwd = {
          current:'',
          next:'',
          confirm:''
        };


        setTimeout(()=>{

          this.pwdSuccess=false;

        },3500);


      },


      error:(err)=>{


        console.error(
          "Erreur changement mot de passe",
          err
        );


        if(err.error?.message){

          this.pwdError =
          err.error.message;

        }
        else{

          this.pwdError =
          "Erreur lors du changement du mot de passe.";

        }


      }

    });
  }
}