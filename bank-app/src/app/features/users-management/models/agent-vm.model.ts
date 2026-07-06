import { AgentUser } from '../../../shared/models/agent-user.model';

export interface AgentVM extends AgentUser {
  assignedCount:   number;
  enCoursCount:    number;
  traiteesCount:   number;
  enRetardCount?:  number;
  tauxResolution:  number;
}