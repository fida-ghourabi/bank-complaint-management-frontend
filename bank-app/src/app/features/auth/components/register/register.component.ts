import { Component, EventEmitter, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {


@Output()
changeTab = new EventEmitter<'login'>();
@Output()
registerSuccess = new EventEmitter<string>();

  /* ─── Forms ─── */
  registerForm!: FormGroup;

  /* ─── Password toggles ─── */
  showRegPassword   = false;
  showRegConfirm    = false;
  constructor(private fb: FormBuilder) {}






    ngOnInit() {
      this.buildForm()
    
    }

  passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm  = group.get('confirm')?.value;
  return password === confirm ? null : { passwordMismatch: true };
}
 /* ═══════════════ Forms ═══════════════ */
 
  private buildForm(): void {
  
 
    this.registerForm = this.fb.group(
      {
        nom:      ['', Validators.required],
        prenom:   ['', Validators.required],
        cin:      ['', Validators.required],
        account:  ['', Validators.required],
        email:    ['', [Validators.required, Validators.email]],
        phone:    ['', Validators.required],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirm:  ['', Validators.required],
        terms:    [false, Validators.requiredTrue],
      },
      { validators: this.passwordsMatchValidator },
    );
  }

  /* ═══════════════ Getters (template helpers) ═══════════════ */
 
  get f_reg()   { return this.registerForm.controls; }

  get passwordsMismatch(): boolean {
    return (
      !!this.registerForm.errors?.['passwordMismatch'] &&
      !!this.registerForm.get('confirm')?.touched
    );
  }

  /* ═══════════════ Password toggles ═══════════════ */
 
  toggle(field: 'reg' | 'regConfirm'): void {
    if (field === 'reg')        this.showRegPassword   = !this.showRegPassword;
    if (field === 'regConfirm') this.showRegConfirm    = !this.showRegConfirm;
  }

  /* ═══════════════ Submit handlers ═══════════════ */
 

 
  onRegisterSubmit(): void {
    if (this.registerForm.invalid) { this.registerForm.markAllAsTouched(); return; }
    // TODO: this.authService.register(this.registerForm.value).subscribe(...)
    this.registerSuccess.emit("Compte créé. Vous pouvez maintenant vous connecter");
    this.registerForm.reset({ terms: false });
    setTimeout(() => this.changeTab.emit('login'), 1200);
  }
  
  
  goToLogin() {
  this.changeTab.emit('login');
 }
}
