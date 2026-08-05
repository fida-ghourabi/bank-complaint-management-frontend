import { Component, EventEmitter, Output } from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
  Validators,

} from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [  ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

    loginForm!: FormGroup;

    /* ─── Password toggles ─── */
    showLoginPassword = false;
    
    @Output()
    changeTab = new EventEmitter<'register'>();
    @Output()
    loginSuccess = new EventEmitter<string>();

    constructor(private fb: FormBuilder, private authService:AuthService, private router: Router) {}

  

    ngOnInit() {
      this.buildForm()
    
    }
    
     /* ═══════════════ Forms ═══════════════ */
     
    private buildForm(): void {
        this.loginForm = this.fb.group({
          identifier: ['', Validators.required],
          password:   ['', Validators.required],
          remember:   [false],
        });
    }

  /* ═══════════════ Getters (template helpers) ═══════════════ */
 
  get f_login() { return this.loginForm.controls;    }

  toggle(): void {
    this.showLoginPassword = !this.showLoginPassword;
 
  }

  onLoginSubmit(): void {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    
  const request = {

  email:this.loginForm.value.identifier,

  password:this.loginForm.value.password

  };



  this.authService
  .login(request)
  .subscribe({

  next:(response)=>{


  console.log(
  "Utilisateur connecté",
  response
  );

  this.authService.saveAuthentication(response);

  switch(response.role){

case 'Admin':

this.router.navigate(['/admin/dashboard']);

break;

case 'Agent':

this.router.navigate(['/management/complaints']);

break;

case 'Client':

this.router.navigate(['/complaints/list']);

break;

default:

this.router.navigate(['/']);

break;

}


  this.loginSuccess.emit(
  "Connexion réussie"
  );



  },


  error:(error)=>{


  console.error(error);



  }

  });


    }

  goToRegister() {
  this.changeTab.emit('register');
 }
}
