import { Component, inject, input, signal } from '@angular/core';
import { Car } from '../../models/car.model';
import { CarService } from '../../services/car.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { LoadState, withLoadState } from '../../../../shared/load-state';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';

@Component({
  selector: 'app-car-details',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './car-details.html',
  styleUrl: './car-details.scss',
})
export class CarDetails {

  private carService = inject(CarService);

  private readonly router = inject(Router);

  private snackBar = inject(MatSnackBar);

  private authService = inject(AuthCustomService);

  isAuthenicated = this.authService.isAuthenticated;

  readonly id = input.required<string>();

  readonly initial: LoadState<Car> = { status: 'loading' };

  readonly deleting = signal(false);

  state = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) => withLoadState(this.carService.getCarById(id))),
    ),
    { initialValue: this.initial },
  );

  deleteCar(car: Car): void {
    if (!confirm(`Delete ${car.make} ${car.model}?`)) return;

    this.deleting.set(true);

    this.carService.deleteCar(car._id).subscribe({
      next: () => this.router.navigate(['/cars']),
      error: (err: Error) => {
        this.openErrorSnackBar(err.message);
        this.deleting.set(false);
      },
    });
  }

  private openErrorSnackBar(message: string): void {
    this.snackBar.open(message, 'Dismiss', {
      duration: 15000,
      panelClass: ['error-snackbar']
    });
  }
}


