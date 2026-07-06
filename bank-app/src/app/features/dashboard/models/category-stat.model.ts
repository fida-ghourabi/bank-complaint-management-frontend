import { ComplaintCategory } from '../../../shared/enums/complaint-category.enum';
export interface CategoryStat {
  value: ComplaintCategory;
  label: string;
  icon: string;
  count: number;
  percent: number;
}