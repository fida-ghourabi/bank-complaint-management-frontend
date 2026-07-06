import { ClientUser } from '../../../shared/models/client-user.model';
import { UserStatus } from '../../users-management/enums/user-status.enum';
const DAY = 86_400_000;
const ago = (days: number): Date => new Date(Date.now() - days * DAY);

/* ── MOCK DATA (à remplacer par un appel API) ──────── */

export const MOCK_PROFILE: ClientUser = {
  id : 'CC-01',
  numeroClient: 'CC-4587',
  name:         'Mohamed Trabelsi',
  cin:          'A1234567',
  phone:        '+216 98 765 432',
  email:        'mohamed.trabelsi@example.com',
  status:        UserStatus.ACTIF,
  dateCreated:  ago(1200)
};