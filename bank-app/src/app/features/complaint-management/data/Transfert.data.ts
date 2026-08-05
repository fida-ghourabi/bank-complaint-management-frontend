import { ComplaintTransferService } from "../../../shared/enums/complaint-transfer-service.enum";


export const TRANSFERT = [

  {
    label: "Monétique",
    value: ComplaintTransferService.CardService
  },

  {
    label: "Service compte",
    value: ComplaintTransferService.AccountService
  },

  {
    label: "Service virement",
    value: ComplaintTransferService.TransferService
  },

  {
    label: "Service crédits",
    value: ComplaintTransferService.LoanService
  },

  {
    label: "Support informatique",
    value: ComplaintTransferService.DigitalBankingService
  },

  {
    label: "Agence",
    value: ComplaintTransferService.BranchService
  }

];