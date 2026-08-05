import { UserStatus } from "../../features/users-management/enums/user-status.enum";

export interface Agent {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  status:  UserStatus;
  createdAt: Date;
  assignedComplaints: number;
  inProgressComplaints: number;
  resolutionRate: number;
}