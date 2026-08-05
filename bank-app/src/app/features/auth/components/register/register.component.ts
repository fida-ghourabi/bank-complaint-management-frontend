import { Component, EventEmitter, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ClientService } from '../../../users-management/services/client.service';
import { AuthApiService } from '../../services/auth-api.service';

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
  constructor(private fb: FormBuilder,  private authApiService : AuthApiService) {}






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

  if (this.registerForm.invalid) {
     console.log("FORMULAIRE INVALIDE");
    console.log(this.registerForm.value);
    console.log(this.registerForm.errors);


    this.registerForm.markAllAsTouched();
    return;
  }

  console.log("FORMULAIRE OK");

  const formValue = this.registerForm.value;


  const request = {

    firstName: formValue.prenom,

    lastName: formValue.nom,

    email: formValue.email,

    password: formValue.password,

    confirmPassword: formValue.confirm,

    cin: formValue.cin,

    phoneNumber: formValue.phone

  };

console.log('Register request sent', request);
  this.authApiService.register(request)
    .subscribe({

      next: (response) => {

        console.log("Client créé :", response);


        this.registerSuccess.emit(
          "Compte créé. Vous pouvez maintenant vous connecter"
        );


        this.registerForm.reset({
          terms:false
        });


        setTimeout(() => {
          this.changeTab.emit('login');
        },1200);

      },


      error: (err)=>{

        console.error(
          "Erreur inscription",
          err
        );


      }

    });


}
  
  
  goToLogin() {
  this.changeTab.emit('login');
 }
}
