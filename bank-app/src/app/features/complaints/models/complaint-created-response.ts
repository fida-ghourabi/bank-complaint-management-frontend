export interface ComplaintCreatedResponse {

  id: string;

  referenceNumber: string;

  category: string;

  subCategory: string;

  subject: string;

  description: string;

  priority: string;

  status: string;

  slaDueDate: string;

  clientId: string;

  clientName: string;

  assignedAgentId?: string;

  assignedAgentName?: string;

  createdAt: string;

  updatedAt: string;

  unread: boolean;
}