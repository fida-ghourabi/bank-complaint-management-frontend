import { Attachment } from "./attachment.model";

export interface ThreadMessage {
  isAgent:      boolean;
  text:         string;
  date:         Date;
  attachments?: Attachment[];
}