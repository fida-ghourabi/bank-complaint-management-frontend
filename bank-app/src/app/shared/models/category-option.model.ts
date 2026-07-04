import { ComplaintCategory } from '../enums/complaint-category.enum';

export interface CategoryOption {
  value: ComplaintCategory;
  label: string;
  icon: string;
}