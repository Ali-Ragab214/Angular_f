import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { sanitizeApiMessage } from '../../../../core/http/api-error.util';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register-page.html',
  styleUrl: './register-page.css',
})
export class RegisterPage {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  isSubmitting = false;
  serverError = '';
  successMessage = '';
  registerForm = this.fb.group({
    firstName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['user'],
  });
  get firstName() {
    return this.registerForm.get('firstName');
  }
  get email() {
    return this.registerForm.get('email');
  }
  get password() {
    return this.registerForm.get('password');
  }
  get role() {
    return this.registerForm.get('role');
  }

  loginLinkQuery(): Record<string, string> {
    const r = this.route.snapshot.queryParamMap.get('returnUrl');
    return r ? { returnUrl: r } : {};
  }

  onSubmit() {
    this.serverError = '';
    this.successMessage = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formValue = this.registerForm.value as {
      firstName: string;
      email: string;
      password: string;
      role: string;
    };

    this.authService.register(formValue).subscribe({
      next: () => {
        this.isSubmitting = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        void this.router.navigate(['/auth/login'], {
          queryParams: {
            ...(returnUrl ? { returnUrl } : {}),
            registered: '1',
          },
        });
      },
      error: (err) => {
        this.isSubmitting = false;
        this.serverError = sanitizeApiMessage(err.error?.message);
      },
    });
  }
}
