import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

const API_BASE = 'http://localhost:4000/api/paymob';

export interface Customer {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
}

export interface CreateIntentionRequest {
  amount: number;
  currency: string;
  customer: Customer;
}

export interface PaymentIntentionData {
  intentionId: string;
  clientSecret: string;
  checkoutUrl: string;
  paymentId: string;
  raw: {
    intention_order_id: number;
    special_reference: string;
    [key: string]: any;
  };
}

export interface CreateIntentionResponse {
  success: boolean;
  message: string;
  data: PaymentIntentionData;
}

export interface PaymentStatusResponse {
  paymentId: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  amount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookPayload {
  type: string;
  obj: {
    id: number;
    success: boolean;
    amount_cents: number;
    currency: string;
    order: {
      id: number;
      merchant_order_id: string;
    };
  };
  hmac: string;
}

export interface ConfirmPaymentResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    user: string;
    intentionId: string;
    amount: number;
    currency: string;
    status: 'completed' | 'pending' | 'failed';
    specialReference: string;
    createdAt: string;
    updatedAt: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private http = inject(HttpClient);

  /**
   * Create a payment intention for Paymob checkout
   */
  createIntention(payload: CreateIntentionRequest): Observable<PaymentIntentionData> {
    return this.http.post<CreateIntentionResponse>(`${API_BASE}/create-intention`, payload).pipe(
      map((response) => {
        if (!response.success) {
          throw new Error(response.message || 'Failed to create payment intention');
        }
        return response.data;
      }),
    );
  }

  /**
   * Get payment status from backend
   */
  getPaymentStatus(paymentId: string): Observable<PaymentStatusResponse> {
    return this.http.get<PaymentStatusResponse>(`${API_BASE}/status/${paymentId}`);
  }

  /**
   * Confirm payment via webhook (called after Paymob redirects back)
   */
  confirmPayment(webhookData: WebhookPayload): Observable<ConfirmPaymentResponse> {
    return this.http.post<ConfirmPaymentResponse>(`${API_BASE}/webhook`, webhookData);
  }

  /**
   * Confirm payment after returning from Paymob checkout
   * Uses stored metadata to construct and send webhook confirmation
   */
  confirmPaymentAfterRedirect(metadata: {
    paymentId?: string;
    orderId?: number;
    merchantOrderId?: string;
  }): Observable<ConfirmPaymentResponse> {
    if (!metadata.orderId || !metadata.merchantOrderId) {
      throw new Error('Missing order or merchant order ID');
    }

    // Construct webhook payload with stored data
    const webhookData: WebhookPayload = {
      type: 'TRANSACTION',
      obj: {
        id: metadata.orderId,
        success: true,
        amount_cents: 20000, // Will be updated by backend
        currency: 'EGP',
        order: {
          id: metadata.orderId,
          merchant_order_id: metadata.merchantOrderId,
        },
      },
      hmac: 'frontend-initiated', // Backend should verify this
    };

    return this.confirmPayment(webhookData);
  }

  /**
   * Store payment metadata in session storage
   */
  storePaymentMetadata(
    paymentId: string,
    planId?: string,
    planName?: string,
    orderId?: number,
    merchantOrderId?: string,
  ): void {
    const metadata = {
      paymentId,
      planId,
      planName,
      orderId, // intention_order_id from Paymob
      merchantOrderId, // special_reference from Paymob
      timestamp: new Date().toISOString(),
    };
    sessionStorage.setItem('payment_metadata', JSON.stringify(metadata));
  }

  /**
   * Retrieve payment metadata from session storage
   */
  getPaymentMetadata(): {
    paymentId: string;
    planId?: string;
    planName?: string;
    orderId?: number;
    merchantOrderId?: string;
    timestamp?: string;
  } | null {
    const data = sessionStorage.getItem('payment_metadata');
    return data ? JSON.parse(data) : null;
  }

  /**
   * Clear payment metadata
   */
  clearPaymentMetadata(): void {
    sessionStorage.removeItem('payment_metadata');
  }
}
