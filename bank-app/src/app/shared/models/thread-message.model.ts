export interface ThreadMessage {
  isAgent:      boolean;
  text:         string;
  date:         Date;
  attachments?: string[];
}