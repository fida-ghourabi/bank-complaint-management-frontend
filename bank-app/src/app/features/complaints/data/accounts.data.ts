import { AccountOption } from '../models/account.model';

export const CLIENT_ACCOUNTS: AccountOption[] = [
  {
    id: 'acc-1',
    label: 'Compte courant ****4587',
    type: 'courant'
  },
  {
    id: 'acc-2',
    label: 'Compte épargne ****2314',
    type: 'epargne'
  },
  {
    id: 'acc-3',
    label: 'Compte EUR ****8745',
    type: 'devise'
  }
];