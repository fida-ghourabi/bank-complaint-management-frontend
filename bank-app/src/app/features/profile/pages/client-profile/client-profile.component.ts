import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientUser } from '../../../../shared/models/client-user.model';
import { MOCK_PROFILE } from '../../data/mock-profile-client.data';

import { LinkedAccount } from '../../models/linked-account.model';
import { MOCK_ACCOUNTS } from '../../data/linked-account.data';
import { ProfileService } from '../../services/profile.service';

/* ── COMPONENT ────────────────────────────────────── */

@Component({
  selector:    'app-client-profile',
  standalone:  true,
  imports:     [CommonModule, FormsModule, DatePipe],
  templateUrl: './client-profile.component.html',
  styleUrl:    './client-profile.component.scss'
})
export class ClientProfileComponent implements OnInit {

  loading = true;

  profile!: ClientUser;
  formProfile!: ClientUser;
  accounts: LinkedAccount[] = [];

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

  get bankAccounts(): LinkedAccount[] {
    return this.accounts.filter(a => a.type === 'compte');
  }

  ngOnInit(): void {
  this.profileService
  .getClientProfile()
  .subscribe({

  next:(data)=>{


  this.profile={

  ...data,

  name:
  data.firstName + ' ' + data.lastName,

  numeroClient:
  data.customerNumber,

  phone:
  data.phoneNumber,

  dateCreated:
  data.createdAt

  };



  this.accounts =
  data.accounts.map((account:any)=>({

  label:
  `Compte ${account.type}`,

  number:
  account.accountNumber,

  type:
  'compte',

  balance:
  account.balance

  }));


  this.loading=false;


  },


  error:(err)=>{

  console.error(
  "Erreur chargement profil",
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



    const request = {

    firstName:
    names[0],

    lastName:
    names.slice(1).join(' '),

    email:
    this.formProfile.email,

    phoneNumber:
    this.formProfile.phone

    };



    this.profileService
    .updateClientProfile(request)
    .subscribe({

    next:()=>{


    this.profile={
    ...this.formProfile
    };


    this.editMode=false;


    this.saveSuccess=true;


    setTimeout(()=>{
    this.saveSuccess=false;
    },3500);


    },


    error:(error)=>{

    console.error(
    "Erreur update profil client",
    error
    );

    }

    });

  }

  /* ── SECURITE / MOT DE PASSE ──────────────────── */

  savePwd(): void {
    this.pwdError = '';
    if (!this.pwd.current || !this.pwd.next || !this.pwd.confirm) {
      this.pwdError = 'Merci de remplir tous les champs.';
      return;
    }
    if (this.pwd.next.length < 8) {
      this.pwdError = 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
      return;
    }
    if (this.pwd.next !== this.pwd.confirm) {
      this.pwdError = 'La confirmation ne correspond pas au nouveau mot de passe.';
      return;
    }
   
    this.profileService
    .changeClientPassword({

    oldPassword:this.pwd.current,

    newPassword:this.pwd.next,

    confirmPassword:this.pwd.confirm

    })
    .subscribe({

    next:()=>{


    this.pwd={
    current:'',
    next:'',
    confirm:''
    };


    this.pwdSuccess=true;


    setTimeout(()=>{
    this.pwdSuccess=false;
    },3500);


    },


    error:(error)=>{


    console.error(
    "Erreur changement password client",
    error
    );


    this.pwdError =
    "Ancien mot de passe incorrect";


    }

    });

    
  }

  /* ── HELPERS ──────────────────────────────────── */

  accountIcon(type: LinkedAccount['type']): string {
    return type === 'carte' ? 'ti-credit-card' : 'ti-building-bank';
  }
}