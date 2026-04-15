# Paymob Payment Integration Guide

This document describes the Paymob payment flow implemented in the BlogSpace Angular application.

## Overview

The payment system allows users to subscribe to paid plans (Creator: $12/month, Pro: $29/month) using Paymob as the payment processor.

## Architecture

### Services

#### `payment.service.ts`

Located in: `src/app/features/subscription/services/payment.service.ts`

**Methods:**

- `createIntention(payload)` - Creates a payment intention and returns checkout URL
- `getPaymentStatus(paymentId)` - Retrieves payment status from backend
- `storePaymentMetadata(paymentId, planId, planName)` - Stores payment data in sessionStorage
- `getPaymentMetadata()` - Retrieves stored payment metadata
- `clearPaymentMetadata()` - Clears payment metadata

**Interfaces:**

- `CreateIntentionRequest` - Request body for creating payment intention
- `CreateIntentionResponse` - Response from create intention endpoint
- `PaymentStatusResponse` - Payment status response
- `Customer` - Customer information object

### Components

#### `PlansPage` (Updated)

Located in: `src/app/features/subscription/pages/plans/plans-page.ts`

**Features:**

- Displays 3 plans: Reader (Free), Creator ($12), Pro ($29)
- Handles free plan redirects to registration
- Handles paid plan payment flow
- Shows loading states during payment processing
- Displays error messages
- Builds customer data with fallbacks

**Methods:**

- `onPlanSelect(plan)` - Entry point for plan selection
- `handleFreePlan()` - Handles free plan selection
- `handlePaidPlan(plan)` - Initiates Paymob payment flow
- `buildCustomerData(user)` - Constructs customer object with fallbacks
- `clearError()` - Clears error messages

#### `PaymentResult` (New)

Located in: `src/app/features/subscription/pages/payment-result/payment-result.ts`

**Features:**

- Handles redirect after Paymob checkout
- Retrieves payment status from backend
- Implements polling mechanism (5-second intervals, 60-second max)
- Displays different UI based on payment status
- Shows success/failure/pending/cancelled states
- Provides retry and navigation options

**Statuses Handled:**

- `loading` - Initial loading state
- `completed` - Payment successful
- `failed` - Payment failed
- `cancelled` - Payment cancelled by user
- `pending` - Waiting for payment confirmation
- `error` - System error

**Polling Logic:**

- Polls every 5 seconds for payment status
- Maximum 12 attempts (60 seconds total)
- Stops when status becomes completed/failed
- Shows remaining attempts to user

## Payment Flow

### Step 1: User Selects Plan

```
PlansPage → onPlanSelect(plan)
```

### Step 2: Check Authentication

```
If user not logged in:
  → Redirect to login page
Else:
  → Continue to payment
```

### Step 3: Create Payment Intention

```
POST /api/paymob/create-intention
{
  "amount": 12 or 29,
  "currency": "EGP",
  "customer": {
    "first_name": "User First Name",
    "last_name": "User Last Name",
    "email": "user@example.com",
    "phone_number": "+20 10..."
  }
}
```

**Response:**

```json
{
  "checkoutUrl": "https://paymob.com/checkout/...",
  "paymentId": "pay_xxx",
  "intentionId": "intent_xxx",
  "clientSecret": "secret_xxx"
}
```

### Step 4: Store Metadata & Redirect

```
sessionStorage.setItem('payment_metadata', {
  paymentId: "pay_xxx",
  planId: "creator",
  planName: "Creator"
})

window.location.href = checkoutUrl
```

### Step 5: User Completes Paymob Checkout

User fills payment details on Paymob and completes transaction.

### Step 6: Redirect to Payment Result Page

```
User redirected to: /payment-result
```

### Step 7: Poll Payment Status

```
GET /api/paymob/status/:paymentId

Polling every 5 seconds:
- If completed → Show success UI
- If failed → Show error UI
- If pending → Continue polling
- If cancelled → Show cancellation UI
```

## Backend Endpoints

### Create Payment Intention

```
POST /api/paymob/create-intention
Authorization: Bearer <access_token>

Request:
{
  "amount": number (in EGP),
  "currency": "EGP",
  "customer": {
    "first_name": string,
    "last_name": string,
    "email": string,
    "phone_number": string
  }
}

Response:
{
  "checkoutUrl": string,
  "paymentId": string,
  "intentionId": string,
  "clientSecret": string
}
```

### Get Payment Status

```
GET /api/paymob/status/:paymentId
Authorization: Bearer <access_token>

Response:
{
  "paymentId": string,
  "status": "pending" | "completed" | "failed" | "cancelled",
  "amount": number,
  "currency": "EGP",
  "createdAt": ISO8601,
  "updatedAt": ISO8601
}
```

## Error Handling

### Missing Payment ID

- If `paymentId` not found in sessionStorage
- Display error: "Payment ID not found. Please try again."
- Show "Try Again" button to return to plans

### API Errors

- Display error message from response
- Show retry option
- Log error to console

### Polling Timeout

- After 60 seconds without completion
- Display: "Payment verification timeout. Please contact support."
- Show navigation options

## Security Considerations

1. **Never trust frontend for payment success**
   - Always verify on backend using `GET /api/paymob/status/:paymentId`
   - Webhook updates are the source of truth

2. **Session Storage vs Local Storage**
   - Uses `sessionStorage` for payment metadata
   - Cleared automatically on browser close
   - Prevents payment data persistence

3. **HTTPS Only**
   - All payment requests must use HTTPS
   - Paymob requires HTTPS checkout URL

4. **Authentication**
   - All payment endpoints require valid access token
   - Auth interceptor handles token injection

## Routes

```typescript
{
  path: 'plans',
  component: PlansPage
}

{
  path: 'payment-result',
  component: PaymentResult
}
```

## UI/UX Features

### Loading States

- Spinning loader during payment creation
- Button disabled to prevent multiple clicks
- "Processing..." text shown to user

### Error Messages

- Clear, user-friendly error text
- Dismissible error banner
- Consistent styling with app color palette

### Success/Failure States

- Large icons indicating status
- Plan name displayed in messages
- Action buttons for next steps

### Responsive Design

- Works on mobile and desktop
- Touch-friendly button sizes
- Readable text on small screens

## Testing Checklist

- [ ] Free plan redirects to registration
- [ ] Logged-in user can initiate paid plan purchase
- [ ] Payment intention API call succeeds
- [ ] Redirect to Paymob works
- [ ] Payment result page loads after redirect
- [ ] Payment status polling works
- [ ] Success state displays correctly
- [ ] Failed state displays correctly
- [ ] Cancelled state displays correctly
- [ ] Pending state polls correctly
- [ ] Timeout after 60 seconds shows error
- [ ] Error messages display properly
- [ ] Retry buttons work
- [ ] Navigation buttons work

## Configuration

### API Base URL

```typescript
const API_BASE = 'http://localhost:4000/api/paymob';
```

Update this for production environment.

### Polling Configuration

```typescript
pollingCount = 0;
maxPollingAttempts = 12; // 12 * 5s = 60 seconds max
interval(5000); // 5 second interval
```

Adjust these values as needed.

## Future Enhancements

1. **Payment History**
   - Store payment records in database
   - Show transaction history to users

2. **Invoice Generation**
   - Generate PDF invoices after successful payment
   - Send to user email

3. **Subscription Management**
   - Allow plan upgrades/downgrades
   - Show subscription status

4. **Automatic Renewals**
   - Handle recurring payments
   - Send renewal reminders

5. **Payment Retry**
   - Automatic retry for failed payments
   - Manual retry interface

6. **Analytics**
   - Track conversion rates
   - Monitor payment failures
   - Analyze plan popularity

## Support

For issues or questions:

1. Check browser console for errors
2. Verify backend endpoint URLs
3. Ensure valid authentication tokens
4. Contact Paymob support for payment issues
