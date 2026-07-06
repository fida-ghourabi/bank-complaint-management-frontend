import { UserStatus } from '../../features/users-management/enums/user-status.enum';
export interface AgentUser {
  id:          string;
  matricule?:   string;
  name:        string;
  initials?:    string;
  email:       string;
  phone:       string;
  status:      UserStatus;
  poste?:       string;
  service?:     string;
  dateJoined:  Date;
}