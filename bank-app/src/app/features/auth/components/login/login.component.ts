import { Component, EventEmitter, Output } from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
  Validators,

} from '@angular/forms';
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

    constructor(private fb: FormBuilder) {}

  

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
    // TODO: this.authService.login(this.loginForm.value).subscribe(...)
    this.loginSuccess.emit("Connexion réussie. Redirection en cours...");
  }

  goToRegister() {
  this.changeTab.emit('register');
 }
}
