import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { RegisterPayload } from '../../models/auth.model';
import { AuthService } from '../../services/auth.service';

const passwordsMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
};

type RegisterControlName =
  | 'firstName'
  | 'lastName'
  | 'dni'
  | 'birthDate'
  | 'email'
  | 'address'
  | 'phone'
  | 'username'
  | 'password'
  | 'confirmPassword';

@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.html',
  styleUrl: './register-page.css',
})
export class RegisterPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly feedback = signal('');
  readonly feedbackType = signal<'success' | 'error'>('success');

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    dni: ['', [Validators.required, Validators.maxLength(20)]],
    birthDate: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    address: [''],
    phone: [''],
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]],
  }, {
    validators: passwordsMatchValidator,
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.feedback.set('');

    const { firstName, lastName, dni, birthDate, email, address, phone, username, password } = this.form.getRawValue();
    const user: RegisterPayload = {
      nombre: firstName,
      apellido: lastName,
      dni,
      fecha_nacimiento: birthDate,
      email,
      domicilio: address,
      telefono: phone,
      user_name: username,
      password,
    };
    this.authService.register(user)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.feedbackType.set('success');
          this.feedback.set(response.message);
        },
        error: (error: Error) => {
          this.feedbackType.set('error');
          this.feedback.set(error.message);
        },
      });
  }

  hasError(controlName: RegisterControlName, errorName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.touched && control.hasError(errorName);
  }

  get passwordMismatch(): boolean {
    return this.form.touched && this.form.hasError('passwordMismatch');
  }
}
