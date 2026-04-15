import { Component, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PaymentService, CreateIntentionRequest, Customer } from '../../services/payment.service';
import { AuthService } from '../../../auth/services/auth.service';

interface Plan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  buttonLabel: string;
  buttonClass: string;
  isPaid: boolean;
  highlighted?: boolean;
}

@Component({
  selector: 'app-plans-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './plans-page.html',
  styleUrl: './plans-page.css',
})
export class PlansPage {
  private paymentService = inject(PaymentService);
  private authService = inject(AuthService);
  private destroyRef = inject(DestroyRef);

  plans: Plan[] = [
    {
      id: 'free',
      name: 'Reader',
      price: 0,
      description: 'Follow writers, comment, and save favorites.',
      features: ['Unlimited reading', 'No publishing on the site'],
      buttonLabel: 'Create free account',
      buttonClass: 'text-[#0A0A0A] border border-[#111111] hover:bg-[#111111] hover:text-white',
      isPaid: false,
    },
    {
      id: 'creator',
      name: 'Creator',
      price: 12,
      description: 'Publish a steady cadence without going all-in.',
      features: [
        'Up to 4 published posts / month',
        'Author profile & byline',
        'Basic analytics (design placeholder)',
      ],
      buttonLabel: 'Subscribe to Creator',
      buttonClass: 'text-white bg-[#111111] border border-[#111111] hover:bg-[#000000]',
      isPaid: true,
      highlighted: true,
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 29,
      description: 'Unlimited publishing plus priority placement.',
      features: [
        'Unlimited published posts',
        'Featured slots in rotation (mock)',
        'Priority support lane',
      ],
      buttonLabel: 'Subscribe to Pro',
      buttonClass: 'text-[#0A0A0A] border border-[#0A0A0A]/15 hover:bg-[#F2F2F2]',
      isPaid: true,
    },
  ];

  loadingPlanId: string | null = null;
  errorMessage: string | null = null;

  onPlanSelect(plan: Plan): void {
    if (!plan.isPaid) {
      // Handle free plan
      this.handleFreePlan();
      return;
    }

    // Handle paid plan
    this.handlePaidPlan(plan);
  }

  private handleFreePlan(): void {
    // Redirect to register or login
    window.location.href = '/auth/register';
  }

  private handlePaidPlan(plan: Plan): void {
    const user = this.authService.user();

    if (!user) {
      // Redirect to login
      window.location.href = '/auth/login?returnUrl=/plans';
      return;
    }

    this.loadingPlanId = plan.id;
    this.errorMessage = null;

    // Build customer data with fallbacks
    const customer = this.buildCustomerData(user);

    const payload: CreateIntentionRequest = {
      amount: plan.price,
      currency: 'EGP',
      customer,
    };

    this.paymentService
      .createIntention(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.loadingPlanId = null;
          console.log('Payment intention created:', response);

          // Store payment metadata with order IDs for webhook matching
          this.paymentService.storePaymentMetadata(
            response.paymentId,
            plan.id,
            plan.name,
            response.raw.intention_order_id,
            response.raw.special_reference,
          );

          // Redirect to Paymob checkout
          console.log('Redirecting to checkout URL:', response.checkoutUrl);
          window.location.href = response.checkoutUrl;
        },
        error: (err) => {
          this.loadingPlanId = null;
          const errorMessage =
            err?.error?.message || err?.message || 'Failed to process payment. Please try again.';
          this.errorMessage = errorMessage;
          console.error('Payment error:', err);
        },
      });
  }

  private buildCustomerData(user: any): Customer {
    return {
      first_name: user.firstName || 'User',
      last_name: user.lastName || 'Account',
      email: user.email || 'noemail@example.com',
      phone_number: user.phone || '+20 10 00000000',
    };
  }

  clearError(): void {
    this.errorMessage = null;
  }
}
