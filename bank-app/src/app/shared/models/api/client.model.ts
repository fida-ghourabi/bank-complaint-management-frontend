import { ComplaintCategory } from "../../enums/complaint-category.enum";
import { ComplaintPriority } from "../../enums/complaint-priority.enum";
import { ComplaintStatus } from "../../enums/complaint-status.enum";

export interface ClientListDto {

  id: string;

  customerNumber: string;

  cin: string;

  firstName: string;

  lastName: string;

  email: string;

  status: string;

  createdAt: Date;

  totalComplaints: number;

  openComplaints: number;
}


export interface ClientDetailsDto {

  id: string;

  customerNumber: string;

  cin: string;

  firstName: string;

  lastName: string;

  email: string;

  phoneNumber: string;

  status: string;

  createdAt: Date;

complaints: ComplaintHistory[];
}


export interface ComplaintHistory {

  id: string;

  referenceNumber: string;

  subject: string;

  category: ComplaintCategory;

  subCategory: string;

  status: ComplaintStatus;

  priority: ComplaintPriority;

  createdAt: Date;

}