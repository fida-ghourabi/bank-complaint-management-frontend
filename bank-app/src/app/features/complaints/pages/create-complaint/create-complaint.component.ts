import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

/* ── TYPES ────────────────────────────────────────── */
import { ComplaintCategory } from '../../../../shared/enums/complaint-category.enum';
import { ComplaintPriority } from '../../../../shared/enums/complaint-priority.enum';
import { ComplaintChannel } from '../../../../shared/enums/complaint-channel.enum';

import { CategoryOption } from '../../../../shared/models/category-option.model';
import { ChannelOption } from '../../models/channel-option.model';
import { AccountOption } from '../../models/account.model';
import { CardOption } from '../../models/card.model';

import { CATEGORIES } from '../../../../shared/data/categories.data';
import { CHANNELS } from '../../data/channels.data';
import { PRIORITIES } from '../../data/priorities.data';
import { AGENCIES } from '../../data/agencies.data';
import { CLIENT_ACCOUNTS } from '../../data/accounts.data';
import { CLIENT_CARDS } from '../../data/cards.data';
import { SUBCATEGORY_MAP } from '../../data/subcategories.data';
import { STEPS } from '../../data/steps.data';

// ─── Sub-components ───────────────────────────────────────────────────────────

import { ComplaintHeroComponent } from '../../components/complaint-hero/complaint-hero.component';
import { ComplaintStepperComponent } from '../../components/complaint-stepper/complaint-stepper.component';
import { ComplaintStepIncidentComponent } from '../../components/complaint-step-incident/complaint-step-incident.component';
import { ComplaintStepDescriptionComponent } from '../../components/complaint-step-description/complaint-step-description.component';
import { ComplaintStepAttachmentsComponent } from '../../components/complaint-step-attachments/complaint-step-attachments.component';
import { ComplaintStepSummaryComponent } from '../../components/complaint-step-summary/complaint-step-summary.component';
import { ComplaintNavigationComponent } from '../../components/complaint-navigation/complaint-navigation.component';
import { ComplaintSuccessComponent } from '../../components/complaint-success/complaint-success.component';
import { ComplaintService } from '../../services/complaint.service';
import { BankCardService } from '../../../../core/services/bank-card.service';
import { BankAccountService } from '../../../../core/services/bank-account.service';

@Component({
  selector: 'app-create-complaint',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ComplaintHeroComponent,
    ComplaintStepperComponent,
    ComplaintStepIncidentComponent,
    ComplaintStepDescriptionComponent,
    ComplaintStepAttachmentsComponent,
    ComplaintStepSummaryComponent,
    ComplaintNavigationComponent,
    ComplaintSuccessComponent,
  ],
  templateUrl: './create-complaint.component.html',
  styleUrl: './create-complaint.component.scss'
})
export class CreateComplaintComponent implements OnInit, OnDestroy {

  /* ── STATE ─────────────────────────────────────────────── */

  form!: FormGroup;

  currentStep = 0;
  submitted = false;
  isSubmitting = false;
  submitSuccess = false;

  referenceNumber = '';

  selectedFiles: File[] = [];
  clientAccounts : AccountOption[] = [];
  clientCards : CardOption[] = [];

  private subs = new Subscription();

  readonly maxFiles = 5;
  readonly maxFileSize = 5 * 1024 * 1024;
  readonly allowedTypes = ['application/pdf', 'image/png', 'image/jpeg'];

  /* ── DATA ──────────────────────────────────────────────── */

  readonly categories = CATEGORIES;
  readonly channels = CHANNELS;
  readonly priorities = PRIORITIES;
  readonly agencies = AGENCIES;

  readonly steps = STEPS;

  /* ── CONSTRUCTOR ───────────────────────────────────────── */

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private complaintService: ComplaintService,
    private bankAccountService: BankAccountService,
    private bankCardService: BankCardService

  ) {}

  /* ── LIFECYCLE ─────────────────────────────────────────── */

  ngOnInit(): void {
    this.buildForm();
    this.watchCategory();

    this.loadClientAccounts();

    this.loadClientCards();

  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }


  private loadClientAccounts():void{


    this.bankAccountService
    .getMyAccounts()
    .subscribe({

    next:(accounts)=>{

    console.log('Comptes récupérés', accounts);
    this.clientAccounts =
    accounts.map(account => ({


    id: account.id,


  
    label:`${account.type} ${account.accountNumber}`,

    type: account.type.toLowerCase() as
          'courant' | 'epargne' | 'devise'


    }));


    },


    error:(error)=>{

    console.error(
    'Erreur récupération comptes',
    error
    );

    }


    });


  }



  private loadClientCards():void{


      this.bankCardService
      .getMyCards()
      .subscribe({

      next:(cards)=>{

      console.log('Cartes récupérées', cards);

      this.clientCards =
      cards.map(card => ({


      id:card.id,


      label:
      `${card.type} ${card.maskedCardNumber}`


      }));


      },


      error:(error)=>{


      console.error(
      'Erreur récupération cartes',
      error
      );


      }


      });


      }
  /* ── FORM ──────────────────────────────────────────────── */

  private buildForm(): void {
    this.form = this.fb.group({
      category:        [null, Validators.required],
      subcategory:     ['',   Validators.required],
      cardId:          [''],
      accountId:       ['',   Validators.required],
      dateIncident:    [null],
      timeIncident:    [null],
      location:        [''],
      channel:         [null, Validators.required],
      agencyId:        [''],
      financialImpact: [null],
      amount:          [null, Validators.min(0)],
      subject:         ['',   [Validators.required, Validators.minLength(6),  Validators.maxLength(120)]],
      description:     ['',   [Validators.required, Validators.minLength(30), Validators.maxLength(2000)]],
      priority:        ['normale', Validators.required],
    });
  }

  private watchCategory(): void {
    const sub = this.form.get('category')!.valueChanges.subscribe(() => {
      this.form.patchValue({ subcategory: '' });
    });
    this.subs.add(sub);
  }

  /* ── GETTERS ───────────────────────────────────────────── */

  get selectedCategory(): CategoryOption | undefined {
    return this.categories.find(c => c.value === this.form.get('category')?.value);
  }

  get selectedChannel(): ChannelOption | undefined {
    return this.channels.find(c => c.value === this.form.get('channel')?.value);
  }

  get selectedAccount(): AccountOption | undefined {
    return this.clientAccounts.find(a => a.id === this.form.get('accountId')?.value);
  }

  get selectedCard(): CardOption | undefined {
    return this.clientCards.find(c => c.id === this.form.get('cardId')?.value);
  }

  get subcategories(): string[] {
    const cat = this.form.get('category')?.value as ComplaintCategory | null;
    return cat ? (SUBCATEGORY_MAP[cat] ?? []) : [];
  }

  /* ── SELECTORS (forwarded from child @Output events) ────── */

  onSelectCategory(value: ComplaintCategory): void {
    this.form.patchValue({ category: value, subcategory: '' });
  }

  onSelectPriority(value: ComplaintPriority): void {
    this.form.patchValue({ priority: value });
  }

  onSelectChannel(value: ComplaintChannel): void {
    this.form.patchValue({ channel: value, agencyId: '' });
  }

  onSetFinancialImpact(val: boolean): void {
    this.form.patchValue({ financialImpact: val });
    if (!val) { this.form.patchValue({ amount: null }); }
  }

  /* ── NAVIGATION ────────────────────────────────────────── */

  nextStep(): void {
    if (!this.validateStep(this.currentStep)) { return; }
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
      this.submitted = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.submitted = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ── STEP VALIDATION ───────────────────────────────────── */

  private validateStep(step: number): boolean {
    this.submitted = true;

    if (step === 0) {
      const fields = ['category', 'subcategory', 'accountId', 'channel'];
      const valid = fields.every(k => this.form.get(k)!.valid);
      if (!valid) { this.markFields(fields); }
      return valid;
    }

    if (step === 1) {
      const fields = ['subject', 'description', 'priority'];
      const valid = fields.every(k => this.form.get(k)!.valid);
      if (!valid) { this.markFields(fields); }
      return valid;
    }

    return true;
  }

  private markFields(keys: string[]): void {
    keys.forEach(k => this.form.get(k)?.markAsTouched());
    document.querySelector('.err')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ── FILES ─────────────────────────────────────────────── */

  onFilesAdded(files: File[]): void {
    for (const file of files) {
      if (this.selectedFiles.length >= this.maxFiles) { break; }
      if (!this.allowedTypes.includes(file.type)) { continue; }
      if (file.size > this.maxFileSize) { continue; }
      const dup = this.selectedFiles.some(x => x.name === file.name && x.size === file.size);
      if (dup) { continue; }
      this.selectedFiles.push(file);
    }
  }

  onRemoveFile(index: number): void {
    this.selectedFiles.splice(index, 1);
  }

  /* ── SUBMIT ────────────────────────────────────────────── */

  onSubmit(): void {
    
    this.submitted = true;

    this.form.markAllAsTouched();


    if (this.form.invalid) {
      document.querySelector('.ng-invalid')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });

      return;
    }


    this.isSubmitting = true;


    const value = this.form.value;


    const formData = new FormData();


    formData.append(
      'Category',
      value.category
    );


    formData.append(
      'SubCategory',
      value.subcategory
    );


    formData.append(
      'RelatedBankAccountId',
      value.accountId
    );


    if(value.cardId){

      formData.append(
        'RelatedBankCardId',
        value.cardId
      );

    }


    formData.append(
      'Subject',
      value.subject
    );


    formData.append(
      'Description',
      value.description
    );



    formData.append(
      'IncidentDate',
      `${value.dateIncident}T00:00:00`
    );


    formData.append(
      'IncidentTime',
      `${value.timeIncident}:00`
    );



    formData.append(
      'Location',
      value.location
    );



    formData.append(
      'Channel',
      value.channel
    );



    if(value.agencyId){

      formData.append(
        'BranchName',
        value.agencyId
      );

    }



    if(value.financialImpact){

       formData.append(
      'FinancialImpact',
       value.amount.toString().replace(',', '.')
  );

    }



    formData.append(
      'Priority',
      value.priority
    );



    this.selectedFiles.forEach(file => {

      formData.append(
        'Attachments',
        file
      );

    });


    console.log('FormData envoyé :');

    formData.forEach((value, key) => {
      console.log(key, value);
    });
    this.complaintService
        .createComplaint(formData)
        .subscribe({

          next:(response)=>{

            this.isSubmitting=false;

            this.submitSuccess=true;

            this.referenceNumber =
              response.referenceNumber;

          },


          error:(err)=>{

            this.isSubmitting=false;

            console.error(
              "Erreur création réclamation",
              err
            );

          }

        });

  }

  /* ── HELPERS ───────────────────────────────────────────── */

  private generateReference(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(100_000 + Math.random() * 900_000);
    return `REC-${year}-${random}`;
  }

  onNewComplaint(): void {
    this.submitted = false;
    this.submitSuccess = false;
    this.selectedFiles = [];
    this.referenceNumber = '';
    this.currentStep = 0;
    this.form.reset({ priority: 'normale' });
  }

  onGoToList(): void {
    this.router.navigate(['/complaints/list']);
  }
}