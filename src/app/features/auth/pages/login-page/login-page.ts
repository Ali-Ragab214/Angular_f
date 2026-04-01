import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  isSubmitting = false;
  isSubmitted = false;
  successMessage = '';
  serverError = '';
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
      next: (res: any) => {
        console.log('Login success', res);
        this.isSubmitting = false;
        this.successMessage = res.message || 'Login successful';

        // Store token in localStorage
        if (res.accessToken) {
          localStorage.setItem('authToken', res.accessToken);
          localStorage.setItem('user', JSON.stringify(res.user));
        }

        // Reset form
        this.loginForm.reset();
        this.isSubmitted = false;
      },
      error: (err) => {
        this.isSubmitting = false;
        this.serverError = err?.error?.message || 'Something went wrong';
        console.error('Login error:', err);
      },
    });
  }
}
