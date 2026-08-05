import { UserStatus } from '../../features/users-management/enums/user-status.enum';

export interface ClientUser {
  id:            string;
  numeroClient:  string;
  name:          string;
  initials?:      string;
  cin:           string;
  phone:         string;
  email:         string;
  status:        UserStatus;
  dateCreated:   Date;
  totalComplaints?: number;
  openComplaints?: number;
}