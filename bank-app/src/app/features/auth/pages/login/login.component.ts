import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  HostListener,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
 
export type TabKey = 'login' | 'register';
 
export interface ToastState {
  message: string;
  type: 'success' | 'error';
  visible: boolean;
}
 
function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm  = group.get('confirm')?.value;
  return password === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('tabLoginBtn')    private tabLoginRef!: ElementRef<HTMLButtonElement>;
  @ViewChild('tabRegisterBtn') private tabRegisterRef!: ElementRef<HTMLButtonElement>;
 
  /* ─── Flag SSR-safe ─── */
  private readonly isBrowser: boolean;
 
  /* ─── Tabs ─── */
  activeTab: TabKey = 'login';
  indicatorStyle: { transform: string; width: string } = {
    transform: 'translateX(0px)',
    width: '0px',
  };
 
  /* ─── Password toggles ─── */
  showLoginPassword = false;
  showRegPassword   = false;
  showRegConfirm    = false;
 
  /* ─── Toast ─── */
  toast: ToastState = { message: '', type: 'success', visible: false };
 
  /* ─── Timeline ─── */
  readonly timelineSteps = ['Déposée', 'Étudiée', 'Traitée', 'Clôturée'];
  activeStepIndex = 0;
  private timelineInterval?: ReturnType<typeof setInterval>;
 
  /* ─── Ticket counter ─── */
  ticketDisplay = 'N° 2026-00000';
  private readonly TICKET_FINAL = 4217;
  private ticketRaf?: number;
 
  /* ─── Forms ─── */
  loginForm!: FormGroup;
  registerForm!: FormGroup;
 
  constructor(
    private fb: FormBuilder,
    @Inject(PLATFORM_ID) platformId: object,
  ) {
    // isPlatformBrowser est false en SSR/Angular Universal, true dans le navigateur.
    this.isBrowser = isPlatformBrowser(platformId);
  }
 
  /* ═══════════════ Lifecycle ═══════════════ */
 
  ngOnInit(): void {
    this.buildForms();
 
    // Les APIs navigateur (window, performance, requestAnimationFrame)
    // ne sont accessibles qu'en contexte browser.
    if (this.isBrowser) {
      this.startTimeline();
      this.animateTicket();
    }
  }
 
  ngAfterViewInit(): void {
    if (this.isBrowser) {
      this.updateIndicator();
    }
  }
 
  ngOnDestroy(): void {
    clearInterval(this.timelineInterval);
    if (this.isBrowser && this.ticketRaf) {
      cancelAnimationFrame(this.ticketRaf);
    }
  }
 
  @HostListener('window:resize')
  onResize(): void {
    if (this.isBrowser) this.updateIndicator();
  }
 
  /* ═══════════════ Forms ═══════════════ */
 
  private buildForms(): void {
    this.loginForm = this.fb.group({
      identifier: ['', Validators.required],
      password:   ['', Validators.required],
      remember:   [false],
    });
 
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
      { validators: passwordsMatchValidator },
    );
  }
 
  /* ═══════════════ Getters (template helpers) ═══════════════ */
 
  get f_login() { return this.loginForm.controls;    }
  get f_reg()   { return this.registerForm.controls; }
 
  get passwordsMismatch(): boolean {
    return (
      !!this.registerForm.errors?.['passwordMismatch'] &&
      !!this.registerForm.get('confirm')?.touched
    );
  }
 
  /* ═══════════════ Tab navigation ═══════════════ */
 
  switchTab(tab: TabKey): void {
    this.activeTab = tab;
    if (this.isBrowser) {
      setTimeout(() => this.updateIndicator());
    }
  }
 
  private updateIndicator(): void {
    const loginEl    = this.tabLoginRef?.nativeElement;
    const registerEl = this.tabRegisterRef?.nativeElement;
    if (!loginEl || !registerEl) return;
 
    const target = this.activeTab === 'login' ? loginEl : registerEl;
    const offset = target.offsetLeft - loginEl.offsetLeft;
 
    this.indicatorStyle = {
      transform: `translateX(${offset}px)`,
      width:     `${target.offsetWidth}px`,
    };
  }
 
  /* ═══════════════ Password toggles ═══════════════ */
 
  toggle(field: 'login' | 'reg' | 'regConfirm'): void {
    if (field === 'login')      this.showLoginPassword = !this.showLoginPassword;
    if (field === 'reg')        this.showRegPassword   = !this.showRegPassword;
    if (field === 'regConfirm') this.showRegConfirm    = !this.showRegConfirm;
  }
 
  /* ═══════════════ Submit handlers ═══════════════ */
 
  onLoginSubmit(): void {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    // TODO: this.authService.login(this.loginForm.value).subscribe(...)
    this.showToast('Connexion réussie. Redirection en cours…', 'success');
  }
 
  onRegisterSubmit(): void {
    if (this.registerForm.invalid) { this.registerForm.markAllAsTouched(); return; }
    // TODO: this.authService.register(this.registerForm.value).subscribe(...)
    this.showToast('Compte créé. Vous pouvez maintenant vous connecter.', 'success');
    this.registerForm.reset({ terms: false });
    setTimeout(() => this.switchTab('login'), 1200);
  }
 
  /* ═══════════════ Toast ═══════════════ */
 
  private showToast(message: string, type: 'success' | 'error'): void {
    this.toast = { message, type, visible: true };
    setTimeout(() => (this.toast = { ...this.toast, visible: false }), 2800);
  }
 
  /* ═══════════════ Timeline animation ═══════════════ */
 
  private startTimeline(): void {
    // window.matchMedia est une API navigateur — protégée par isBrowser.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
 
    this.timelineInterval = setInterval(() => {
      this.activeStepIndex = (this.activeStepIndex + 1) % this.timelineSteps.length;
    }, 2600);
  }
 
  /* ═══════════════ Ticket count-up ═══════════════ */
 
  private animateTicket(): void {
    // performance.now() et requestAnimationFrame sont des APIs navigateur.
    const duration = 900;
    const start    = performance.now();
 
    const step = (now: number): void => {
      const progress = Math.min(1, (now - start) / duration);
      const current  = Math.floor(progress * this.TICKET_FINAL);
      this.ticketDisplay = `N° 2026-${String(current).padStart(5, '0')}`;
      if (progress < 1) {
        this.ticketRaf = requestAnimationFrame(step);
      }
    };
 
    this.ticketRaf = requestAnimationFrame(step);
  }
}
