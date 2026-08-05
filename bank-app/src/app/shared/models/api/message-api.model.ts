import { AttachmentDto } from './attachment-api.model';


export interface MessageDto {


  id: string;


  content: string;


  isAgent: boolean;


  createdAt: string;



  attachments: AttachmentDto[];


}