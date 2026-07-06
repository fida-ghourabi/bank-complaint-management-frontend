import { ClientUser} from '../../../shared/models/client-user.model';
import { UserStatus } from '../../users-management/enums/user-status.enum';

const DAY = 86_400_000;
const ago = (days: number): Date => new Date(Date.now() - days * DAY);
export const MOCK_CLIENTS: ClientUser[] = [
  { id: 'CL-01', numeroClient: 'CC-4587', name: 'Mohamed Trabelsi', initials: 'MT', cin: 'A1234567', phone: '+216 98 765 432', email: 'mohamed.trabelsi@example.com', status: UserStatus.ACTIF,  dateCreated: ago(1200) },
  { id: 'CL-02', numeroClient: 'CC-4587', name: 'Fida Ghourabi',    initials: 'FG', cin: 'B7890123', phone: '+216 98 765 432', email: 'fida.ghourabi@example.com',   status: UserStatus.ACTIF,  dateCreated: ago(980)  },
  { id: 'CL-03', numeroClient: 'CC-4587', name: 'Ghaya Dridi',      initials: 'GD', cin: 'C4567890', phone: '+216 98 765 432', email: 'ghaya.dridi@example.com',     status: UserStatus.ACTIF,  dateCreated: ago(430)  },
  { id: 'CL-04', numeroClient: 'CC-9921', name: 'Sonia Rekik',      initials: 'SR', cin: 'D0123456', phone: '+216 98 765 432', email: 'sonia.rekik@example.com',     status: UserStatus.BLOQUE, dateCreated: ago(60)   }
];