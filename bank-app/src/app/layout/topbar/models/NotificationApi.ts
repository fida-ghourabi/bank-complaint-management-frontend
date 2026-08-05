import { ComplaintStatus } from "../../../shared/enums/complaint-status.enum";
import { NotifType } from "../enums/notiftype.enum";

export interface NotificationApiDto {

id:string;

type:NotifType;

title:string;

message:string;

read:boolean;

status?:ComplaintStatus;

complaintId:string;

createdAt:string;

}