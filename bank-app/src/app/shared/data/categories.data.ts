import { CategoryOption } from '../models/category-option.model';
import { ComplaintCategory } from '../enums/complaint-category.enum';

export const CATEGORIES: CategoryOption[] = [
  {
    value: ComplaintCategory.CARD,
    label: 'Carte bancaire',
    icon: '💳'
  },
  {
    value: ComplaintCategory.ACCOUNT,
    label: 'Compte bancaire',
    icon: '🏦'
  },
  {
    value: ComplaintCategory.TRANSFER,
    label: 'Virement',
    icon: '💸'
  },
  {
    value: ComplaintCategory.CREDIT,
    label: 'Crédit',
    icon: '📋'
  },
  {
    value: ComplaintCategory.PAYMENT,
    label: 'Paiement en ligne',
    icon: '🛒'
  },
  {
    value: ComplaintCategory.DIGITAL,
    label: 'Application mobile',
    icon: '📱'
  },
  {
    value: ComplaintCategory.AGENCY,
    label: 'Agence bancaire',
    icon: '🏢'
  },
  {
    value: ComplaintCategory.OTHER,
    label: 'Autre',
    icon: '❓'
  }
];