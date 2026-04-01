import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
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
      next: (res: any) => {
        console.log('Registration success', res);
        this.isSubmitting = false;
        this.successMessage = res.message || 'Registration successful';

        // Reset form
        this.registerForm.reset();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.serverError = err.error?.message || 'Registration failed';
      },
    });
  }
}
