export interface AgentApiDto {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  status: number;
  assignedComplaints: number;
  inProgressComplaints: number;
  resolutionRate: number;
}