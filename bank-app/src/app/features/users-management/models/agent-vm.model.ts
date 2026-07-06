import { AgentUser } from '../../../shared/models/agent-user.model';

export interface AgentVM extends AgentUser {
  assignedCount:   number;
  enCoursCount:    number;
  traiteesCount:   number;
  tauxResolution:  number;
}