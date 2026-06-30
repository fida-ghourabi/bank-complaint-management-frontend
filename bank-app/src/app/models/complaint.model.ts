import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-create-complaint',
  templateUrl: './create-complaint.component.html',
  styleUrls: ['./create-complaint.component.scss']
})
export class CreateComplaintComponent implements OnInit {

  // ======================
  // STEP CONTROL
  // ======================
  currentStep: number = 1;

  get progressPercentage(): number {
    return (this.currentStep / 5) * 100;
  }

  // ======================
  // FORM
  // ======================
  form!: FormGroup;

  // ======================
  // DATA
  // ======================
  categories = [
    {
      value: 'carte',
      label: 'Carte bancaire',
      description: 'Problèmes liés aux cartes bancaires',
      icon: '💳'
    },
    {
      value: 'compte',
      label: 'Compte bancaire',
      description: 'Problèmes de compte',
      icon: '🏦'
    },
    {
      value: 'virement',
      label: 'Virement',
      description: 'Problèmes de transferts',
      icon: '💸'
    },
    {
      value: 'credit',
      label: 'Crédit',
      description: 'Crédits et prêts',
      icon: '💰'
    },
    {
      value: 'paiement',
      label: 'Paiement en ligne',
      description: 'Paiements web et mobile',
      icon: '🌐'
    },
    {
      value: 'mobile',
      label: 'Application mobile',
      description: 'App STB mobile',
      icon: '📱'
    },
    {
      value: 'agence',
      label: 'Agence bancaire',
      description: 'Problèmes en agence',
      icon: '🏢'
    },
    {
      value: 'autre',
      label: 'Autre',
      description: 'Autres problèmes',
      icon: '❓'
    }
  ];

  selectedCategory: string | null = null;

  channels = [
    'Agence',
    'Distributeur (DAB/GAB)',
    'Application mobile',
    'Site web',
    'Centre d’appel'
  ];

  availableSubCategories: string[] = [];

  selectedFiles: File[] = [];

  selectedCategoryLabel: string | null = null;

  // ======================
  // SUBCATEGORY MAP
  // ======================
  subCategoryMap: any = {
    carte: [
      'Carte bloquée',
      'Carte avalée',
      'Paiement refusé',
      'Retrait impossible',
      'Débit non autorisé'
    ],
    virement: [
      'Virement non reçu',
      'Virement rejeté',
      'Montant incorrect'
    ]
  };

  // ======================
  // INIT
  // ======================
  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      category: [null, Validators.required],
      subCategory: [null, Validators.required],
      incidentDate: [null, Validators.required],
      incidentTime: [null, Validators.required],
      location: ['', Validators.required],
      channel: [null, Validators.required],
      agency: [''],
      financialImpact: [false],
      amount: [null],
      subject: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  // ======================
  // STEP NAVIGATION
  // ======================
  nextStep(): void {
    if (this.currentStep < 5) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  // ======================
  // CATEGORY
  // ======================
  selectCategory(value: string): void {
    this.selectedCategory = value;

    const cat = this.categories.find(c => c.value === value);
    this.selectedCategoryLabel = cat?.label || null;

    this.form.patchValue({ category: value });

    this.availableSubCategories = this.subCategoryMap[value] || [];
    this.form.patchValue({ subCategory: null });
  }

  selectSubCategory(sub: string): void {
    this.form.patchValue({ subCategory: sub });
  }

  // ======================
  // CHANNEL
  // ======================
  selectChannel(channel: string): void {
    this.form.patchValue({ channel });
  }

  // ======================
  // FINANCIAL IMPACT
  // ======================
  setFinancialImpact(value: boolean): void {
    this.form.patchValue({ financialImpact: value });

    if (!value) {
      this.form.patchValue({ amount: null });
    }
  }

  // ======================
  // FILE UPLOAD
  // ======================
  onFileSelect(event: any): void {
    const files: FileList = event.target.files;

    for (let i = 0; i < files.length; i++) {
      if (this.selectedFiles.length < 5) {
        this.selectedFiles.push(files[i]);
      }
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDragLeave(): void {
    // optional UI effect
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();

    if (event.dataTransfer?.files) {
      const files = event.dataTransfer.files;

      for (let i = 0; i < files.length; i++) {
        if (this.selectedFiles.length < 5) {
          this.selectedFiles.push(files[i]);
        }
      }
    }
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
  }

  fileSize(size: number): string {
    if (size < 1024) return size + ' B';
    if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB';
    return (size / (1024 * 1024)).toFixed(1) + ' MB';
  }

  // ======================
  // SUBMIT
  // ======================
  submitComplaint(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = {
      ...this.form.value,
      files: this.selectedFiles
    };

    console.log('Complaint submitted:', payload);

    alert('Réclamation envoyée avec succès !');
  }
}