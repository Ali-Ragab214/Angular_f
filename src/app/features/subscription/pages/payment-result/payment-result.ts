import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PaymentService, PaymentStatusResponse } from '../../services/payment.service';
import { interval, Subject, takeUntil, switchMap, tap } from 'rxjs';

type PaymentStatus = 'pending' | 'completed' | 'failed' | 'cancelled' | 'loading' | 'error';

@Component({
  selector: 'app-payment-result',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './payment-result.html',
  styleUrl: './payment-result.css',
})
export class PaymentResult implements OnInit, OnDestroy {
  private paymentService = inject(PaymentService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  status: PaymentStatus = 'loading';
  paymentData: PaymentStatusResponse | null = null;
  paymentId: string | null = null;
  planName: string | null = null;
  errorMessage: string | null = null;
  pollingCount = 0;
  maxPollingAttempts = 12; // 12 * 5s = 60 seconds max

  ngOnInit(): void {
    const metadata = this.paymentService.getPaymentMetadata();

    if (!metadata?.paymentId) {
      this.status = 'error';
      this.errorMessage = 'Payment ID not found. Please try again.';
      return;
    }

    this.paymentId = metadata.paymentId;
    this.planName = metadata.planName || 'Unknown Plan';

    // First, confirm the payment with backend to trigger webhook processing
    this.confirmPaymentWithBackend(metadata);
  }

  private confirmPaymentWithBackend(metadata: any): void {
    // Call confirmation endpoint to process webhook
    this.paymentService
      .confirmPaymentAfterRedirect(metadata)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          console.log('Payment confirmed with backend');
          // After confirmation, fetch the payment status
          setTimeout(() => this.fetchPaymentStatus(), 1000);
        },
        error: (err) => {
          console.error('Confirmation error:', err);
          // If confirmation fails, try fetching status anyway
          setTimeout(() => this.fetchPaymentStatus(), 1000);
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private fetchPaymentStatus(): void {
    if (!this.paymentId) return;

    this.status = 'loading';
    this.errorMessage = null;

    this.paymentService
      .getPaymentStatus(this.paymentId)
      .pipe(
        tap((data) => {
          this.paymentData = data;
          this.handlePaymentStatus(data.status);
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        error: (err) => {
          this.status = 'error';
          this.errorMessage = err?.error?.message || 'Failed to check payment status.';
        },
      });
  }

  private handlePaymentStatus(status: string): void {
    switch (status) {
      case 'completed':
        this.status = 'completed';
        this.paymentService.clearPaymentMetadata();
        // Redirect to home after 3 seconds to show success message
        setTimeout(() => {
          void this.router.navigateByUrl('/');
        }, 3000);
        break;

      case 'failed':
        this.status = 'failed';
        this.errorMessage = 'Payment failed. Please try again.';
        break;

      case 'cancelled':
        this.status = 'cancelled';
        this.errorMessage = 'Payment was cancelled.';
        break;

      case 'pending':
        if (this.pollingCount < this.maxPollingAttempts) {
          this.status = 'pending';
          this.pollingCount++;
          // Poll again after 5 seconds
          interval(5000)
            .pipe(
              switchMap(() => this.paymentService.getPaymentStatus(this.paymentId!)),
              tap((data) => this.handlePaymentStatus(data.status)),
              takeUntil(this.destroy$),
            )
            .subscribe({
              error: () => {
                // Continue polling on error
                if (this.pollingCount < this.maxPollingAttempts) {
                  this.handlePaymentStatus('pending');
                }
              },
            });
        } else {
          this.status = 'error';
          this.errorMessage = 'Payment verification timeout. Please contact support.';
        }
        break;

      default:
        this.status = 'error';
        this.errorMessage = 'Unknown payment status.';
    }
  }

  retryPayment(): void {
    void this.router.navigateByUrl('/plans');
  }

  goHome(): void {
    void this.router.navigateByUrl('/');
  }

  goToDashboard(): void {
    void this.router.navigateByUrl('/author/dashboard');
  }
}
