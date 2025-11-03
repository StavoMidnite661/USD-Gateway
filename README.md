# 🚀 USD Gateway Webhook Complete Setup Guide

## 📋 Quick Setup Checklist

- [ ] 1. **Deploy Express server** (not the static demo)
- [ ] 2. **Add webhook endpoint URL to Stripe Dashboard**
- [ ] 3. **Copy webhook secret and add to .env file**
- [ ] 4. **Test webhook using the tester tool**
- [ ] 5. **Implement Polygon token burning logic**
- [ ] 6. **Monitor webhooks in Stripe Dashboard**

## 🌐 Deployment URLs You'll Need

### For Webhook Configuration:
- **Production**: `https://your-domain.com/api/webhooks/stripe`
- **Local Testing**: `http://localhost:3000/api/webhooks/stripe`

### For Your Current Demo:
- **Gateway URL**: https://9l3w3wwqbw68.space.minimax.io
- **Webhook Tester**: https://9l3w3wwqbw68.space.minimax.io/webhook-tester
- **Note**: Static deployment cannot receive webhooks (need server)

## 📦 What's Included

### 1. **Complete Express Server** (`/workspace/live-gateway/`)
- ✅ Payment intent creation with real Stripe integration
- ✅ Webhook endpoint with signature verification
- ✅ Balance checking API
- ✅ Payment event handlers
- ✅ Error handling and logging

### 2. **Webhook Tester Tool** 
- ✅ Health check for webhook endpoint
- ✅ Event testing interface
- ✅ Custom webhook sending
- ✅ Recent events display
- ✅ Access at: `/webhook-tester`

### 3. **Setup Scripts**
- ✅ `WEBHOOK_SETUP.md` - Complete setup instructions
- ✅ `setup-webhook.sh` - Helper script for Stripe CLI

## 🔧 Configuration Files

### .env File:
```bash
STRIPE_SECRET_KEY=sk_live_your_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
PORT=3000
NODE_ENV=production
```

## 🧪 Testing Your Webhook

### Method 1: Webhook Tester Tool
1. Deploy the Express server
2. Open: `http://localhost:3000/webhook-tester`
3. Click "Check Health"
4. Test webhook events

### Method 2: Stripe CLI
```bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Trigger test events
stripe trigger payment_intent.succeeded
stripe trigger payment_intent.payment_failed
```

### Method 3: Make Real Payment
1. Use the deployed gateway
2. Complete a real payment
3. Check Stripe Dashboard → Events

## 🎯 Webhook Event Flow

```
User Pays → Stripe Payment → Webhook Triggered → Token Burn → Transaction Complete
                ↓
         Webhook Receives:
         ✅ payment_intent.succeeded
         ✅ payment_intent.payment_failed
         ✅ payment_intent.processing
```

## 🔥 Token Burning Implementation

When payment succeeds, the webhook will trigger:

```javascript
case 'payment_intent.succeeded':
  const paymentIntent = event.data.object;
  
  // Extract metadata
  const wallet = paymentIntent.metadata.payer_wallet;
  const tokenAmount = paymentIntent.metadata.token_amount;
  const orderId = paymentIntent.metadata.order_id;
  
  // TODO: Add your Polygon token burning logic here
  // burnTokensOnPolygon(wallet, tokenAmount, orderId);
  
  break;
```

## 📊 Monitoring & Debugging

### 1. **Stripe Dashboard**
- Webhook Settings: https://dashboard.stripe.com/webhooks
- Test Events: https://dashboard.stripe.com/test/events
- Live Events: https://dashboard.stripe.com/live/events

### 2. **Server Logs**
The webhook handler logs all events:
```bash
✅ Payment succeeded: pi_1234567890
   Order ID: ORD-ABC123
   Amount: 50 USD
   Wallet: 0x1234567890abcdef...
   Tokens to burn: 1000 POSCR
```

### 3. **Webhook Tester**
- View recent events
- Test custom payloads
- Check endpoint health

## 🚀 Deployment Options

### 1. **Railway** (Recommended)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy
railway login
railway init
railway up
```

### 2. **Render**
- Connect GitHub repository
- Set build command: `npm install`
- Set start command: `node server.js`

### 3. **Heroku**
```bash
heroku create your-app-name
git push heroku main
```

### 4. **Vercel**
- Use Vercel serverless functions
- Configure API routes

## ⚠️ Security Best Practices

1. **Verify Webhook Signatures** ✅ (Already implemented)
2. **Use HTTPS in Production**
3. **Log All Events** ✅ (Already implemented)
4. **Handle Edge Cases** ✅ (Error handling added)
5. **Monitor Failed Webhooks** (Check Stripe Dashboard)

## 🔄 Next Steps After Setup

1. **Add Polygon Integration**
   - Install Web3.js
   - Connect to Polygon RPC
   - Implement token burning function
   - Handle gas fees and transaction confirmations

2. **Add Retry Logic**
   - Store failed token burns
   - Retry mechanism for network issues
   - Manual intervention for stuck transactions

3. **Add Database**
   - Store transaction records
   - Track payment + burn status
   - Historical reporting

4. **Add Monitoring**
   - Webhook delivery monitoring
   - Token burn success rates
   - Payment failure alerts

## 🎉 You're Ready!

Your webhook setup is complete! The server has:
- ✅ Real Stripe integration with your live keys
- ✅ Webhook endpoint with signature verification
- ✅ Event handling for all payment states
- ✅ Testing tools and monitoring
- ✅ Error handling and logging

**Just deploy the Express server and configure your webhook URL in Stripe!**
