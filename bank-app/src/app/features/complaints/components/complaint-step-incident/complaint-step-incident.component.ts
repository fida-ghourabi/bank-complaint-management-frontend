import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CategoryOption } from '../../../../shared/models/category-option.model';
import { ChannelOption } from '../../models/channel-option.model';
import { AccountOption } from '../../models/account.model';
import { CardOption } from '../../models/card.model';
import { AgencyOption } from '../../models/agency.model';
import { ComplaintCategory } from '../../../../shared/enums/complaint-category.enum';
import { ComplaintChannel } from '../../../../shared/enums/complaint-channel.enum';

@Component({
  selector: 'app-complaint-step-incident',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './complaint-step-incident.component.html',
  styleUrl: './complaint-step-incident.component.scss'
})
export class ComplaintStepIncidentComponent {
  @Input() form!: FormGroup;
  @Input() submitted = false;
  @Input() categories: CategoryOption[] = [];
  @Input() channels: ChannelOption[] = [];
  @Input() clientAccounts: AccountOption[] = [];
  @Input() clientCards: CardOption[] = [];
  @Input() agencies: AgencyOption[] = [];
  @Input() subcategories: string[] = [];

  @Output() selectCategory = new EventEmitter<ComplaintCategory>();
  @Output() selectChannel = new EventEmitter<ComplaintChannel>();
  @Output() setFinancialImpact = new EventEmitter<boolean>();
}