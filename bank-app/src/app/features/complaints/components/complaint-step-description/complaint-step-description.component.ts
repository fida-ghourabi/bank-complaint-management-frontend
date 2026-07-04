import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PriorityOption } from '../../models/priority-option.model';
import { ComplaintPriority } from '../../../../shared/enums/complaint-priority.enum';

@Component({
  selector: 'app-complaint-step-description',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './complaint-step-description.component.html',
  styleUrl: './complaint-step-description.component.scss'
})
export class ComplaintStepDescriptionComponent {
  @Input() form!: FormGroup;
  @Input() submitted = false;
  @Input() priorities: PriorityOption[] = [];

  @Output() selectPriority = new EventEmitter<ComplaintPriority>();

  get descriptionLength(): number {
    return this.form.get('description')?.value?.length ?? 0;
  }
}