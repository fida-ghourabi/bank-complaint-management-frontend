import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-complaint-navigation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './complaint-navigation.component.html',
  styleUrl: './complaint-navigation.component.scss'
})
export class ComplaintNavigationComponent {
  @Input() currentStep = 0;
  @Input() totalSteps = 4;
  @Input() isSubmitting = false;

  @Output() prev = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();
}