import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RegisterUserDto } from '../../../../core/models/user';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
import { notBlank } from '../../../../shared/validators/not-blank.validator';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressBarModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {

  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthCustomService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  saving = signal(false);
  saveError = signal<string | null>(null);

  // match the backend registerZSchema: name min 1, valid email, password 6 to 64
  registerForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, notBlank]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(64)]],
  });


  onSubmit(): void {
    const newUser: RegisterUserDto = this.registerForm.getRawValue();

    this.saving.set(true);
    this.saveError.set(null);

    this.registerForm.disable();

    this.authService.addUser(newUser).subscribe({
      next: (response) => {
        this.snackBar.open(`${newUser.name} registered`, 'Close', { duration: 10000 });
        console.log('User registered successfully:', response);
        this.router.navigate(['/cars']);
      },
      error: (err: Error) => {
        this.registerForm.enable();
        this.saveError.set(err.message);
        this.saving.set(false);
      },
    });
  }

}