## Paymob Payment Integration - Troubleshooting Guide

### Issue Fixed: Redirect to Home Instead of Paymob Checkout

**Problem:** When clicking "Subscribe to Creator", the app was redirecting to home instead of opening the Paymob checkout.

**Root Cause:** The API response structure was different than expected.

#### API Response Structure (Actual)

```json
{
    "success": true,
    "message": "Intention created successfully",
    "data": {
        "intentionId": "pi_test_...",
        "clientSecret": "egy_csk_test_...",
        "checkoutUrl": "https://accept.paymob.com/...",
        "paymentId": "69de653969ad48d63235caae",
        "raw": { ... }
    }
}
```

#### What Changed

1. **Updated PaymentService Response Handling:**
   - Added `CreateIntentionResponse` interface with `success`, `message`, and `data` fields
   - Added `PaymentIntentionData` interface for the data object
   - Used `map` operator to extract and return only the `data` object
   - Handles `success: false` by throwing an error

2. **Updated PlansPage Error Handling:**
   - Enhanced error message extraction with fallbacks
   - Added console logging for debugging
   - Better error handling for missing fields

---

## Verification Checklist

Run through these steps to verify the payment flow works:

### 1. Test Free Plan

- [ ] Click "Create free account" on Reader plan
- [ ] Should redirect to `/auth/register`
- [ ] No API call should be made

### 2. Test Paid Plan (Not Logged In)

- [ ] Log out (if logged in)
- [ ] Click "Subscribe to Creator"
- [ ] Should redirect to `/auth/login?returnUrl=/plans`

### 3. Test Paid Plan (Logged In)

- [ ] Log in as a test user
- [ ] Click "Subscribe to Creator"
- [ ] Should show loading spinner on button
- [ ] Should call `POST /api/paymob/create-intention`
- [ ] Should receive response with `success: true` and `data` object
- [ ] Should redirect to Paymob checkout URL
- [ ] Console should show: "Redirecting to checkout URL: https://accept.paymob.com/..."

### 4. Test Payment Status Page

- [ ] After completing/cancelling Paymob payment
- [ ] Should redirect to `/payment-result`
- [ ] Should show loading spinner
- [ ] Should poll `GET /api/paymob/status/:paymentId` every 5 seconds
- [ ] Should eventually show success/failed/cancelled state

### 5. Test Error Scenarios

- [ ] Disable network and click Subscribe → Should show error
- [ ] Check error message is displayed correctly
- [ ] Click "Try Again" button → Should retry

---

## Debugging Steps

If payment flow doesn't work:

### 1. Check Browser Console

```
Look for:
- "Payment intention created:" with response data
- "Redirecting to checkout URL:" with the URL
- Any error messages
```

### 2. Check Network Requests

```
DevTools → Network tab
Look for:
- POST request to /api/paymob/create-intention
- Response status should be 200
- Response body should have structure:
  {
    "success": true,
    "data": { "checkoutUrl": "...", ... }
  }
```

### 3. Verify Response Structure

```typescript
// In browser console, paste this after payment call:
JSON.parse(sessionStorage.getItem('payment_metadata'))

// Should show:
{
  "paymentId": "...",
  "planId": "creator",
  "planName": "Creator",
  "timestamp": "2026-04-14T..."
}
```

### 4. Check Redirect URL

```
After clicking Subscribe:
- Check if window.location.href is being set
- Check if the URL matches Paymob checkout pattern:
  https://accept.paymob.com/unifiedcheckout/...
```

---

## API Response Format

### Success Response

```json
{
    "success": true,
    "message": "Intention created successfully",
    "data": {
        "intentionId": "pi_test_4dcaad26ee964393be9847bab75fe173",
        "clientSecret": "egy_csk_test_f804cacf0160b11e1d40387c4245650b",
        "checkoutUrl": "https://accept.paymob.com/unifiedcheckout/?publicKey=...&clientSecret=...",
        "paymentId": "69de653969ad48d63235caae",
        "raw": {
            "payment_keys": [...],
            "redirection_url": "...",
            "intention_order_id": 506142798,
            ...
        }
    }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message here",
  "data": null
}
```

---

## Implementation Details

### Payment Service Extract Logic

```typescript
createIntention(payload): Observable<PaymentIntentionData> {
  return this.http
    .post<CreateIntentionResponse>(`${API_BASE}/create-intention`, payload)
    .pipe(
      map((response) => {
        if (!response.success) {
          throw new Error(response.message || 'Failed to create payment intention');
        }
        return response.data;  // ← Extracts nested data object
      }),
    );
}
```

This ensures downstream code receives the `PaymentIntentionData` object directly with:

- `checkoutUrl` - URL to redirect to
- `paymentId` - Used for status polling
- `intentionId` - Intent identifier
- `clientSecret` - Paymob client secret

---

## Common Issues and Solutions

### Issue: "Cannot read property 'checkoutUrl' of undefined"

**Solution:** Ensure API response has correct structure with `data` wrapper

### Issue: Redirects to wrong URL

**Solution:** Check that `response.checkoutUrl` is being extracted correctly (must be nested in `response.data`)

### Issue: Payment ID not found on result page

**Solution:** Verify `storePaymentMetadata()` is called before redirect and `paymentId` is present in response

### Issue: Polling never completes

**Solution:** Check that backend `/api/paymob/status/:paymentId` endpoint exists and returns correct status

### Issue: CORS errors

**Solution:** Verify backend allows requests from frontend origin (check CORS headers)

---

## Testing with Mock Data

If backend is unavailable, mock the response:

```typescript
// In payment.service.ts for testing:
createIntention(payload: CreateIntentionRequest): Observable<PaymentIntentionData> {
  // Mock response for testing
  const mockResponse: CreateIntentionResponse = {
    success: true,
    message: "Intention created successfully",
    data: {
      intentionId: "pi_test_mock",
      clientSecret: "egy_csk_test_mock",
      checkoutUrl: "https://accept.paymob.com/unifiedcheckout/?publicKey=test&clientSecret=test",
      paymentId: "mock_payment_id_123",
      raw: {}
    }
  };

  return of(mockResponse).pipe(
    map((response) => {
      if (!response.success) {
        throw new Error(response.message);
      }
      return response.data;
    }),
  );
}
```

---

## Browser Console Commands

Test payment metadata storage:

```javascript
// Set test metadata
sessionStorage.setItem(
  'payment_metadata',
  JSON.stringify({
    paymentId: 'test_payment_123',
    planId: 'creator',
    planName: 'Creator',
  }),
);

// Retrieve and verify
JSON.parse(sessionStorage.getItem('payment_metadata'));

// Clear
sessionStorage.removeItem('payment_metadata');
```

---

## Support

If issues persist:

1. Check backend logs for create-intention endpoint
2. Verify Paymob API credentials are correct
3. Test with Paymob test keys
4. Check browser console for specific errors
5. Verify network connectivity to backend
6. Clear browser cache and session storage
7. Test in incognito window to rule out cache issues
