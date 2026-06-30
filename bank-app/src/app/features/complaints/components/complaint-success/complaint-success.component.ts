import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-complaint-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './complaint-success.component.html',
  styleUrl: './complaint-success.component.scss'
})
export class ComplaintSuccessComponent {
  @Input() referenceNumber = '';

  @Output() newComplaint = new EventEmitter<void>();
  @Output() goToList = new EventEmitter<void>();
}