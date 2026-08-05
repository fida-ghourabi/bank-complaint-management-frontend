export interface CreateComplaintRequest {
  category: string;
  subCategory: string;

  relatedBankAccountId: string;
  relatedBankCardId?: string | null;

  subject: string;
  description: string;

  incidentDate?: string | null;
  incidentTime?: string | null;

  location?: string | null;

  channel: string;

  branchName?: string | null;

  financialImpact?: number | null;

  priority: string;

  attachments: File[];
}