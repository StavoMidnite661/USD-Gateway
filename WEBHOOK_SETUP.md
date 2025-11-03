# Stripe Webhook Setup Guide for USD Gateway

## Overview
Set up Stripe webhooks to automatically trigger token burning when payments succeed, and handle other payment events.

## Step 1: Create Webhook Endpoint in Stripe Dashboard

1. **Go to Stripe Dashboard** → Developers → Webhooks
2. **Click "Add endpoint"**
3. **Set endpoint URL** to:
   ```
   https://your-domain.com/api/webhooks/stripe
   ```
   For local development:
   ```
   http://localhost:3000/api/webhooks/stripe
   ```

4. **Select Events to listen for** (select these 5 critical events):
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`
   - `payment_intent.processing`
   - `payment_intent.requires_action`

5. **Add the webhook** and copy the **Signing secret**

## Step 2: Configure Webhook Secret

Add the webhook secret to your environment:

### For Express Server (.env file):
```bash
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### For Local Development:
```bash
# In your terminal before starting server
export STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## Step 3: Webhook URL Configuration

### Production Deployment
If deploying to platforms like:
- **Railway**: Set webhook URL to `https://your-app.railway.app/api/webhooks/stripe`
- **Render**: Set webhook URL to `https://your-app.onrender.com/api/webhooks/stripe`
- **Heroku**: Set webhook URL to `https://your-app.herokuapp.com/api/webhooks/stripe`
- **Vercel**: Set webhook URL to `https://your-app.vercel.app/api/webhooks/stripe`

### Current Demo Deployment
For the current demo at `https://9l3w3wwqbw68.space.minimax.io`:
- Webhook URL would be: `https://9l3w3wwqbw68.space.minimax.io/api/webhooks/stripe`
- Note: Static deployment doesn't support webhooks (need server)

## Step 4: Update Express Server Configuration

The webhook handler is already implemented in `/workspace/live-gateway/server.js`. Here's what it does:

### Payment Success Flow:
```javascript
case 'payment_intent.succeeded':
  const paymentIntent = event.data.object;
  console.log('✅ Payment succeeded:', paymentIntent.id);
  console.log('   Order ID:', paymentIntent.metadata.order_id);
  console.log('   Amount:', paymentIntent.amount / 100, paymentIntent.currency.toUpperCase());
  console.log('   Wallet:', paymentIntent.metadata.payer_wallet);
  console.log('   Tokens to burn:', paymentIntent.metadata.token_amount, 'POSCR');
  
  // TODO: Trigger token burning on Polygon blockchain
  // burnTokensOnPolygon(paymentIntent.metadata.payer_wallet, paymentIntent.metadata.token_amount);
  break;
```

## Step 5: Test Webhook

### Option 1: Stripe CLI (Recommended)
```bash
# Install Stripe CLI
curl -s https://packages.stripe.dev/api/security/keypair/stripe-cli/gpg | sudo gpg --dearmor -o /usr/share/keyrings/stripe.gpg

# Login to Stripe
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Test webhook
stripe trigger payment_intent.succeeded
```

### Option 2: Make Test Payment
1. Open your gateway URL
2. Make a test payment
3. Check Stripe Dashboard → Events for webhook delivery status

## Step 6: Add Token Burning Logic

Once webhook is working, add the Polygon token burning logic:

```javascript
// In the payment_intent.succeeded case:
async function burnTokensOnPolygon(walletAddress, tokenAmount) {
  try {
    console.log(`🔥 Burning ${tokenAmount} POSCR tokens for ${walletAddress}`);
    
    // TODO: Implement actual blockchain interaction
    // - Connect to Polygon RPC
    // - Load private key securely
    // - Call POSCR burn function
    // - Wait for confirmation
    // - Log transaction hash
    
    const burnTxHash = await web3Contract.methods.burn(tokenAmount).send({
      from: GATEWAY_OPERATOR_WALLET,
      gas: 150000
    });
    
    console.log(`✅ Tokens burned successfully: ${burnTxHash}`);
    console.log(`   Explorer: https://polygonscan.com/tx/${burnTxHash}`);
  } catch (error) {
    console.error('❌ Token burning failed:', error);
    // Handle rollback - could refund payment or retry later
  }
}
```

## Step 7: Production Deployment Checklist

- [ ] Webhook URL configured in Stripe Dashboard
- [ ] Webhook secret added to environment variables
- [ ] Token burning logic implemented
- [ ] Error handling for failed burns
- [ ] Transaction logging
- [ ] Retry mechanism for temporary failures
- [ ] Security: Webhook signature verification

## Step 8: Security Best Practices

1. **Verify Webhook Signatures** (already implemented)
2. **Use HTTPS in Production**
3. **Log All Events** for debugging
4. **Handle Edge Cases** (network failures, gas issues)
5. **Monitor Failed Webhooks** in Stripe Dashboard

## Current Status

✅ Webhook endpoint implemented  
✅ Signature verification code ready  
✅ Payment event handlers coded  
⏳ Webhook URL needs configuration  
⏳ Token burning logic needs implementation  

## Next Steps

1. **Deploy Express server** to a platform that supports webhooks
2. **Configure webhook URL** in Stripe Dashboard
3. **Add webhook secret** to environment
4. **Test webhook** with Stripe CLI
5. **Implement token burning** on Polygon blockchain
