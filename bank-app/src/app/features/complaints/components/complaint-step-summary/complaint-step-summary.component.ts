import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';

import { CategoryOption } from '../../../../shared/models/category-option.model';
import { ChannelOption } from '../../models/channel-option.model';
import { AccountOption } from '../../models/account.model';
import { CardOption } from '../../models/card.model';

@Component({
  selector: 'app-complaint-step-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './complaint-step-summary.component.html',
  styleUrl: './complaint-step-summary.component.scss'
})
export class ComplaintStepSummaryComponent {
  @Input() form!: FormGroup;
  @Input() selectedCategory?: CategoryOption;
  @Input() selectedChannel?: ChannelOption;
  @Input() selectedAccount?: AccountOption;
  @Input() selectedCard?: CardOption;
  @Input() filesCount = 0;
}