import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StepConfig } from '../../models/step-config.model';

@Component({
  selector: 'app-complaint-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './complaint-stepper.component.html',
  styleUrl: './complaint-stepper.component.scss'
})
export class ComplaintStepperComponent {
  @Input() steps: StepConfig[] = [];
  @Input() currentStep = 0;
}