# Payment Flow Integration Guide

## Overview

This guide explains how the Paymob payment integration works with your Angular application and backend webhook.

## Complete Payment Flow

### 1. **User Initiates Payment** (Frontend - plans-page.ts)

```
User clicks "Subscribe to Creator" button
→ Frontend validates user is logged in
→ Frontend calls PaymentService.createIntention()
→ Backend creates payment intention with Paymob
→ Backend returns checkout URL
```

### 2. **Frontend Redirects to Paymob** (plans-page.ts)

```typescript
// Store payment metadata in sessionStorage (including order IDs)
this.paymentService.storePaymentMetadata(
  response.paymentId, // "69debdcbb74774563cb73af8"
  plan.id, // "creator"
  plan.name, // "Creator"
  response.raw.intention_order_id, // 506385807
  response.raw.special_reference, // "BLOG-1776205258898"
);

// Redirect to Paymob checkout
window.location.href = response.checkoutUrl;
```

**Payment Metadata Stored in SessionStorage:**

```json
{
  "paymentId": "69debdcbb74774563cb73af8",
  "planId": "creator",
  "planName": "Creator",
  "orderId": 506385807,
  "merchantOrderId": "BLOG-1776205258898",
  "timestamp": "2026-04-15T00:20:59.552Z"
}
```

### 3. **User Pays in Paymob** (Paymob Gateway)

```
User fills card/payment details
→ Paymob processes payment
→ Paymob calls your backend webhook
→ Backend processes webhook and confirms payment
→ Paymob redirects back to your app
```

### 4. **Backend Webhook Processing**

**Endpoint:** `http://localhost:4000/api/paymob/webhook`

**Webhook Matching:**
The webhook uses the merchant_order_id to match payment records:

- **From Create-Intention**: `special_reference` = `"BLOG-1776205258898"`
- **In Webhook Body**: `obj.order.merchant_order_id` = `"BLOG-1776205258898"` (same value)
- **Backend Query**: Find payment where `specialReference` = `merchant_order_id`

Use `merchant_order_id` from webhook body to look up and update the payment record using the `specialReference` field.

**Request Body (from Paymob):**

```json
{
  "type": "TRANSACTION",
  "obj": {
    "id": 506385807,
    "success": true,
    "amount_cents": 20000,
    "currency": "EGP",
    "order": {
      "id": 506385807,
      "merchant_order_id": "BLOG-1776205258898"
    }
  },
  "hmac": "generated_hmac_here"
}
```

**Backend Should:**

1. Verify HMAC signature for security
2. Extract `merchant_order_id` = "BLOG-1776205258898" from webhook
3. Query: `Payment.findOne({ specialReference: "BLOG-1776205258898" })`
4. Update payment status to "completed"
5. Update user subscription/balance
6. Return success response

**Response (Backend returns):**

```json
{
  "success": true,
  "message": "Webhook processed successfully",
  "data": {
    "_id": "69deb8decdf597dc07f9a3d9",
    "user": "69d2211b3e3926593ce4f7b4",
    "intentionId": "pi_test_a481145792814da1b2d83f59a52b36a4",
    "amount": 200,
    "currency": "EGP",
    "status": "completed",
    "specialReference": "BLOG-1776205258898",
    "transactionId": "506385807"
  }
}
```

    "user": "69d2211b3e3926593ce4f7b4",
    "intentionId": "pi_test_a481145792814da1b2d83f59a52b36a4",
    "amount": 200,
    "currency": "EGP",
    "status": "completed",
    "specialReference": "BLOG-1776203997447",
    "transactionId": "506385807"

}
}

```

### 5. **Frontend Payment Result Verification** (payment-result.ts)
```

Paymob redirects to: /payment-result
→ Frontend retrieves payment metadata from sessionStorage
→ Frontend polls backend for payment status via PaymentService.getPaymentStatus()
→ Every 5 seconds, check if payment status is "completed"
→ Max polling: 60 seconds (12 attempts × 5s)
→ When completed: Show success message → Auto-redirect to home after 3 seconds

```

## Configuration Required

### Backend Setup (What your backend should do)

1. **Create Payment Intention Endpoint** (`POST /api/paymob/create-intention`)
   - Accept customer data and amount
   - Create intention with Paymob API
   - **IMPORTANT:** Set redirect URL to `http://localhost:4000/payment-result`
   - Return checkout URL to frontend

2. **Webhook Endpoint** (`POST /api/paymob/webhook`)
   - Receive Paymob webhook (server-to-server)
   - Verify HMAC signature
   - Update payment record status to "completed"
   - Update user subscription/balance
   - Return success response

3. **Payment Status Endpoint** (`GET /api/paymob/status/:paymentId`)
   - Return current payment status
   - Frontend polls this to check payment confirmation

### Frontend Configuration

**Payment Result Page Redirect URL**
The backend must configure Paymob to redirect to:
```

http://localhost:4000/payment-result

```
(This is where frontend waits and confirms payment)

## Key Files

- **Payment Service**: `src/app/features/subscription/services/payment.service.ts`
  - `createIntention()` - Creates payment with backend
  - `getPaymentStatus()` - Checks payment status
  - `confirmPayment()` - Calls webhook to confirm
  - Metadata storage methods

- **Plans Page**: `src/app/features/subscription/pages/plans/plans-page.ts`
  - Handles "Subscribe to Creator/Pro" clicks
  - Validates user authentication
  - Initiates payment flow

- **Payment Result Page**: `src/app/features/subscription/pages/payment-result/payment-result.ts`
  - Shows payment processing status
  - Polls for payment confirmation
  - Auto-redirects to home on success
  - Shows error states for failed/cancelled payments

- **Routes**: `src/app/app.routes.ts`
  - `/plans` - Subscription plans page
  - `/payment-result` - Payment confirmation page

## Payment Status States

1. **loading** - Initial state, checking payment
2. **pending** - Waiting for payment confirmation (polling)
3. **completed** - Payment successful ✅
   - Shows success message
   - Auto-redirects to home after 3 seconds
4. **failed** - Payment declined
   - Shows error message
   - User can retry
5. **cancelled** - User cancelled payment
   - Shows cancellation message
   - User can retry
6. **error** - System error
   - Shows error message
   - User can retry or contact support

## Integration Checklist

- [ ] Backend webhook endpoint configured at `POST /api/paymob/webhook`
- [ ] Backend payment status endpoint configured at `GET /api/paymob/status/:paymentId`
- [ ] Paymob redirect URL set to `http://localhost:4000/payment-result`
- [ ] Payment creation endpoint includes redirect URL configuration
- [ ] User subscription/balance updated when webhook received
- [ ] HMAC signature verification implemented
- [ ] Test payment with test card credentials
- [ ] Verify payment appears in admin dashboard stats

## Testing

1. Click "Subscribe to Creator" on `/plans`
2. Fill in test card details from Paymob (they provide test cards)
3. Complete payment in Paymob gateway
4. Should redirect to `/payment-result`
5. Frontend should poll and show success
6. Auto-redirect to home after 3 seconds
7. Check admin dashboard to verify balance increased

## Troubleshooting

**"Payment ID not found"**
- Payment metadata not stored in sessionStorage
- Check browser DevTools → Application → Session Storage

**"Webhook processed successfully" but status stays pending**
- Backend might not be updating payment record
- Check backend logs for webhook processing
- Verify payment status endpoint returns updated status

**Forever pending (60s timeout)**
- Webhook might not be configured correctly
- Backend might not be calling Paymob webhook API
- Check backend webhook receiving and processing logic

**Redirect loop or stuck on payment-result**
- Session storage data might be corrupted
- Try clearing cache and refreshing
- Check browser console for errors
```
