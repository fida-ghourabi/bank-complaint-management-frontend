import { UserStatus } from '../../features/users-management/enums/user-status.enum';
export interface AgentUser {
  id:          string;
  name:        string;
  initials:    string;
  email:       string;
  phone:       string;
  status:      UserStatus;
  dateJoined:  Date;
}