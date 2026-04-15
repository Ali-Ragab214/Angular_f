# Paymob Webhook Integration Guide

## Quick Reference

**Payment Matching Flow:**

```
1. Frontend calls /api/paymob/create-intention
   ↓
2. Backend stores payment with special_reference = "BLOG-1776205258898"
   ↓
3. Paymob processes payment
   ↓
4. Paymob redirects to /payment-result
   ↓
5. Frontend calls /api/paymob/webhook to confirm payment
   (with merchant_order_id from metadata)
   ↓
6. Backend queries: Payment.findOne({ specialReference: merchant_order_id })
   ↓
7. Backend updates payment status to "completed"
   ↓
8. Frontend polls /api/paymob/status to verify completion
   ↓
9. User sees success and redirects to home
```

**Key Point:** The frontend initiates webhook confirmation after Paymob redirects back. This ensures the payment is processed immediately.

## Overview

This guide explains how to implement the Paymob webhook endpoint to confirm payments and update user balances.

## Webhook Endpoint Details

**URL:** `POST http://localhost:4000/api/paymob/webhook`

**Called By:**

- Frontend after Paymob redirects to `/payment-result` (frontend-initiated confirmation)
- OR Paymob server for automatic webhooks (if configured)

**Frontend Confirmation Flow:**
When user completes payment in Paymob:

1. Paymob redirects to `/payment-result`
2. Frontend retrieves payment metadata from sessionStorage
3. Frontend calls `POST /api/paymob/webhook` with merchant_order_id
4. Backend processes webhook and updates payment status
5. Frontend polls status endpoint to verify
6. User sees success and auto-redirects to home

### Request Format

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
  "hmac": "frontend-initiated"
}
```

**Note:** `hmac` will be "frontend-initiated" when called from frontend, allowing backend to identify the source.
}
},
"hmac": "generated_hmac_here"
}

````

**IMPORTANT:** The `merchant_order_id` in the webhook body will match the `special_reference` value from the create-intention response.

### Mapping Reference

| Source | Field | Value | Usage |
|--------|-------|-------|-------|
| **Create-Intention Response** | `special_reference` | "BLOG-1776205258898" | Stored in Payment record |
| **Webhook Body** | `obj.order.merchant_order_id` | "BLOG-1776205258898" | Used to find Payment record |

These two values are identical and should be used to match the payment record.

## Backend Implementation Steps

### 1. **Receive and Validate Webhook**

```pseudocode
function handlePaymobWebhook(request):
    body = request.body

    // 1. Verify HMAC signature (security)
    if not verifyHmac(body, PAYMOB_SECRET_KEY):
        return error 401

    // 2. Extract merchant order ID from webhook
    // This MATCHES the special_reference from create-intention
    merchant_order_id = body.obj.order.merchant_order_id

    // 3. Check if transaction was successful
    if not body.obj.success:
        return error 400 "Payment failed"

    return merchant_order_id
````

### 2. **Find and Update Payment Record**

```pseudocode
function processPayment(merchant_order_id):
    // Find payment by merchant_order_id
    // This is the special_reference value we stored during create-intention
    payment = Payment.findOne({
        specialReference: merchant_order_id  // "BLOG-1776205258898"
    })

    if not payment:
        return error 404 "Payment not found"

    // Update payment record
    payment.status = "completed"
    payment.transactionId = body.obj.id
    payment.responseData = body
    payment.save()

    return payment
```

### 3. **Update User Balance/Subscription**

```pseudocode
function updateUserSubscription(payment):
    user = User.findById(payment.user)

    if not user:
        return error 404 "User not found"

    // Find plan details by payment amount
    plan = Plan.findByAmount(payment.amount)

    // Update user subscription
    user.subscription = {
        plan: plan.name,
        status: "active",
        expiresAt: calculateExpiryDate(plan),
        amount: payment.amount
    }

    // Update user balance
    user.balance = (user.balance || 0) + payment.amount
    user.save()

    // Trigger stats update (for admin dashboard)
    updateDashboardStats()

    return user
```

### 4. **Return Success Response**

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
    "transactionId": "506385807",
    "createdAt": "2026-04-15T00:20:59.552Z",
    "updatedAt": "2026-04-15T00:25:00.000Z"
  }
}
```

## Frontend-Backend Integration

### Frontend Flow:

1. User clicks "Subscribe to Creator"
2. Frontend calls `POST /api/paymob/create-intention`
3. Backend returns `checkoutUrl` and stores `merchant_order_id`
4. Frontend redirects to Paymob checkout
5. User completes payment in Paymob

### Backend Flow:

1. Paymob processes payment
2. Paymob sends webhook to `POST /api/paymob/webhook`
3. Backend validates and processes webhook
4. Backend updates payment status to "completed"
5. Backend updates user subscription and balance
6. Backend returns success

### Frontend Recovery:

1. Paymob redirects back to `http://localhost:4000/payment-result`
2. Frontend polls `GET /api/paymob/status/:paymentId` every 5 seconds
3. Once status is "completed", show success and redirect to home

## Important Notes

### Order ID Mapping

- **Frontend stores**: `paymentId` (e.g., "69debdcbb74774563cb73af8")
- **Backend stores**: `merchant_order_id` (e.g., "BLOG-1776205258898")
- **Webhook uses**: `merchant_order_id` to match payment

### Response Data

The webhook response includes the original Paymob response data in `responseData` field:

```json
"responseData": {
  "type": "TRANSACTION",
  "obj": { ... },
  "hmac": "..."
}
```

### Dashboard Stats Update

After webhook processing, update admin dashboard stats:

- Total user balance (sum of all user subscriptions)
- User count (count of subscribed users)
- Average balance per user

## Error Handling

| Scenario                 | Status Code | Message                          |
| ------------------------ | ----------- | -------------------------------- |
| Invalid HMAC             | 401         | "Invalid signature"              |
| Payment not successful   | 400         | "Payment failed"                 |
| Payment record not found | 404         | "Payment not found"              |
| User not found           | 404         | "User not found"                 |
| Already processed        | 200         | "Webhook already processed"      |
| Success                  | 200         | "Webhook processed successfully" |

## Testing the Webhook

### Manual Test with cURL:

```bash
curl -X POST http://localhost:4000/api/paymob/webhook \
  -H "Content-Type: application/json" \
  -d '{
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
    "hmac": "test_hmac"
  }'
```

### Verify:

1. Payment status changed to "completed"
2. User balance increased
3. Admin dashboard stats updated
4. Frontend payment-result page shows success and redirects

## Debugging

### Check Payment Record:

```javascript
// In MongoDB
db.payments.findOne({ specialReference: 'BLOG-1776205258898' });
```

### Check User Balance:

```javascript
// In MongoDB
db.users.findOne({ _id: '69d2211b3e3926593ce4f7b4' });
// Should show updated balance
```

### Check Admin Dashboard Stats:

```bash
GET http://localhost:4000/posts/admin/all-posts
// Response should include updated stats in "stats" field
```

### Debug Logs:

Enable logging in webhook handler to trace:

- Webhook received timestamp
- HMAC validation result
- Payment record found/not found
- User updated successfully
- Stats recalculated
