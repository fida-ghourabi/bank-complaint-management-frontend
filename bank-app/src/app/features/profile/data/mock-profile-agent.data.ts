import { UserStatus } from '../../users-management/enums/user-status.enum';
import { AgentUser } from '../../../shared/models/agent-user.model';
const DAY = 86_400_000;
const ago = (days: number): Date => new Date(Date.now() - days * DAY);

 
export const MOCK_PROFILE: AgentUser = {
  id: 'AG-01',
  matricule:   'AG-1042',
  name:        'Sami Belhaj',
  poste:       'Agent traitement des réclamations',
  service:     'Réclamations',
  phone:       '+216 71 234 567',
  email:       'sami.belhaj@stb.tn',
  status: UserStatus.ACTIF,
  dateJoined: ago(2000)
};