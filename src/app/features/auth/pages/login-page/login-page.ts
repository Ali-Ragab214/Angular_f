import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { sanitizeApiMessage } from '../../../../core/http/api-error.util';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginResponse } from '../../models/auth-response.model';
import { pickRefreshToken } from '../../utils/token-response.util';

@Component({
  selector: 'app-login-page',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isSubmitting = false;
  isSubmitted = false;
  successMessage = '';
  serverError = '';
  /** Shown when redirected after refresh failure */
  sessionEndedNotice = false;

  private querySub?: Subscription;
  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  get email() {
    return this.loginForm.get('email');
  }
  get password() {
    return this.loginForm.get('password');
  }

  ngOnInit(): void {
    this.querySub = this.route.queryParamMap.subscribe((q) => {
      this.sessionEndedNotice = q.get('session') === 'expired';
    });
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }

  private safeReturnUrl(raw: string | null): string {
    if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
      return '/';
    }
    return raw;
  }

  /** Preserve returnUrl when opening Register from login */
  registerLinkQuery(): Record<string, string> {
    const r = this.route.snapshot.queryParamMap.get('returnUrl');
    return r ? { returnUrl: r } : {};
  }

  onSubmit() {
    this.isSubmitted = true;
    this.serverError = '';
    this.successMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formValue = this.loginForm.value as { email: string; password: string };

    this.authService.login(formValue).subscribe({
      next: (res: LoginResponse) => {
        this.isSubmitting = false;
        this.authService.setSession(
          res.accessToken,
          res.user,
          pickRefreshToken(res),
        );
        this.loginForm.reset();
        this.isSubmitted = false;

        const returnUrl = this.safeReturnUrl(
          this.route.snapshot.queryParamMap.get('returnUrl'),
        );
        void this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.serverError = sanitizeApiMessage(err?.error?.message);
      },
    });
  }
}
