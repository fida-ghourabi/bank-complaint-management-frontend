import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-complaint-step-attachments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './complaint-step-attachments.component.html',
  styleUrl: './complaint-step-attachments.component.scss'
})
export class ComplaintStepAttachmentsComponent {

  @Input() selectedFiles: File[] = [];

  @Output() filesAdded = new EventEmitter<File[]>();
  @Output() removeFile = new EventEmitter<number>();

  dragOver = false;

  readonly maxFiles = 5;
  readonly maxFileSize = 5 * 1024 * 1024;
  readonly allowedTypes = ['application/pdf', 'image/png', 'image/jpeg'];

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = true;
  }

  onDragLeave(): void {
    this.dragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
    this.filesAdded.emit(Array.from(event.dataTransfer?.files ?? []));
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.filesAdded.emit(Array.from(input.files ?? []));
    input.value = '';
  }

  fileSize(bytes: number): string {
    return bytes < 1_048_576
      ? `${(bytes / 1024).toFixed(0)} Ko`
      : `${(bytes / 1_048_576).toFixed(1)} Mo`;
  }

  fileIcon(file: File): string {
    return file.type === 'application/pdf' ? '📄' : '🖼️';
  }
}