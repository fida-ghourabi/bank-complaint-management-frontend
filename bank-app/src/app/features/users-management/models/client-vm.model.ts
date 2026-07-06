import { ClientUser  } from '../../../shared/models/client-user.model';

export interface ClientVM extends ClientUser {
  complaintsCount: number;
  openCount:       number;
}