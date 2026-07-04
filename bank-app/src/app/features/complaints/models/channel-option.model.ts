import { ComplaintChannel } from '../../../shared/enums/complaint-channel.enum';

export interface ChannelOption {
  value: ComplaintChannel;
  label: string;
  icon: string;
}