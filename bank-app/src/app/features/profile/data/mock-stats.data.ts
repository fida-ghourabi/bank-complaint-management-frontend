import { AgentStats } from '../models/agent-stats.model';


const DAY = 86_400_000;
const ago = (days: number): Date => new Date(Date.now() - days * DAY);

export const MOCK_STATS: AgentStats = {
  traitees: 312,
  enCours:  14,
  enRetard:  3,
  tauxResolution: 94
};