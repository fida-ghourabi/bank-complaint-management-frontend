import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientUser } from '../../../../shared/models/client-user.model';
import { MOCK_PROFILE } from '../../data/mock-profile-client.data';

import { LinkedAccount } from '../../models/linked-account.model';
import { MOCK_ACCOUNTS } from '../../data/linked-account.data';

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

  get initials(): string {
    return (this.profile?.name ?? '?')
      .split(' ').map(p => p.charAt(0)).join('').slice(0, 2).toUpperCase();
  }

  get bankAccounts(): LinkedAccount[] {
    return this.accounts.filter(a => a.type === 'compte');
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.profile  = MOCK_PROFILE;
      this.accounts = MOCK_ACCOUNTS;
      this.loading  = false;
    }, 550);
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
    if (!this.formProfile.name.trim() || !this.formProfile.email.trim()) return;
    this.profile = { ...this.formProfile };
    this.editMode = false;
    this.saveSuccess = true;
    setTimeout(() => this.saveSuccess = false, 3500);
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
    // Ici : appel API de changement de mot de passe
    this.pwd = { current: '', next: '', confirm: '' };
    this.pwdSuccess = true;
    setTimeout(() => this.pwdSuccess = false, 3500);
  }

  /* ── HELPERS ──────────────────────────────────── */

  accountIcon(type: LinkedAccount['type']): string {
    return type === 'carte' ? 'ti-credit-card' : 'ti-building-bank';
  }
}