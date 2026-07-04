import { ChannelOption } from '../models/channel-option.model';
import { ComplaintChannel } from '../../../shared/enums/complaint-channel.enum';

export const CHANNELS: ChannelOption[] = [
  {
    value: ComplaintChannel.AGENCY,
    label: 'Agence',
    icon: '🏦'
  },
  {
    value: ComplaintChannel.ATM,
    label: 'DAB / GAB',
    icon: '🏧'
  },
  {
    value: ComplaintChannel.MOBILE,
    label: 'Application mobile',
    icon: '📱'
  },
  {
    value: ComplaintChannel.WEB,
    label: 'Site web',
    icon: '🌐'
  },
  {
    value: ComplaintChannel.CALL_CENTER,
    label: 'Centre d’appel',
    icon: '📞'
  }
];