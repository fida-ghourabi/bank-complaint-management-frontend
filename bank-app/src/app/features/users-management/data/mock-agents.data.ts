import { AgentUser} from '../../../shared/models/agent-user.model';
import { UserStatus } from '../../users-management/enums/user-status.enum';

const DAY = 86_400_000;
const ago = (days: number): Date => new Date(Date.now() - days * DAY);
export const MOCK_AGENTS: AgentUser[] = [
  { id: 'AG-01', matricule: 'MAT-01', name: 'Sonia Rekik',    initials: 'SR', email: 'sonia.rekik@stb.com.tn',    phone: '+216 71 340 733', status: UserStatus.ACTIF,   dateJoined: ago(540) },
  { id: 'AG-02', matricule: 'MAT-02', name: 'Ahmed Ben Ali',  initials: 'AB', email: 'ahmed.benali@stb.com.tn',   phone: '+216 71 340 001', status: UserStatus.ACTIF,   dateJoined: ago(320) },
  { id: 'AG-03', matricule: 'MAT-03', name: 'Fatma Jendoubi', initials: 'FJ', email: 'fatma.jendoubi@stb.com.tn', phone: '+216 71 340 044', status: UserStatus.ACTIF,   dateJoined: ago(210) },
  { id: 'AG-04', matricule: 'MAT-04', name: 'Karim Yousfi',   initials: 'KY', email: 'karim.yousfi@stb.com.tn',   phone: '+216 71 340 099', status: UserStatus.INACTIF, dateJoined: ago(700) }
];
