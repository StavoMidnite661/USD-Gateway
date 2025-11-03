# 🚀 USD Gateway Live - Production Deployment Guide

## Quick Deploy to Railway (Recommended)

### Step 1: Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up with your GitHub account
3. Install Railway CLI: `npm install -g @railway/cli`

### Step 2: Deploy from Local Directory
```bash
# In your local terminal
cd /path/to/live-gateway
railway login
railway init
railway up
```

### Step 3: Configure Environment Variables
In Railway dashboard:
1. Go to your project → Variables
2. Add these environment variables:
   ```
   STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   NODE_ENV=production
   ```

### Step 4: Add Custom Domain
1. In Railway dashboard → Settings → Domains
2. Click "Add Domain"
3. Enter your domain (e.g., `api.yourdomain.com`)
4. Follow DNS configuration instructions

### Step 5: Configure Stripe Webhook
1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-railway-domain.railway.app/api/webhooks/stripe`
3. Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
4. Copy webhook secret to Railway environment variables

## 🔧 Alternative: Render.com Deployment

### Step 1: Create Render Account
1. Go to [render.com](https://render.com)
2. Connect your GitHub repository

### Step 2: Create Web Service
1. Click "New +" → Web Service
2. Connect your GitHub repo
3. Build command: `npm install`
4. Start command: `npm start`
5. Set environment variables in dashboard

### Step 3: Add Custom Domain
1. In service settings → Custom Domains
2. Add your domain and configure DNS

## 📊 Deployment Duration & Domain Configuration

### Railway Deployment:
- **Deployment Time**: 2-5 minutes
- **Free Tier**: 500 hours/month
- **Domain Duration**: Permanent (as long as account is active)
- **SSL**: Automatic HTTPS

### Render Deployment:
- **Deployment Time**: 3-10 minutes
- **Free Tier**: 750 hours/month
- **Domain Duration**: Permanent (as long as account is active)
- **SSL**: Automatic HTTPS

## 🔍 Testing Your Deployment

### Health Check
```bash
curl https://your-domain.com/health
# Should return: {"status":"ok","timestamp":"..."}
```

### Test Payment Intent
```bash
curl -X POST https://your-domain.com/api/create-payment-intent \
  -H "Content-Type: application/json" \
  -d '{"amount": 1000, "walletAddress": "0x123..."}'
```

### Webhook Testing
1. Use Stripe CLI: `stripe listen --forward-to https://your-domain.com/api/webhooks/stripe`
2. Or use the webhook tester: https://your-domain.com/webhook-tester.html

## 🔐 Production Checklist

- [ ] Environment variables set correctly
- [ ] Stripe webhook configured with production URL
- [ ] SSL certificate active (automatic)
- [ ] Health check endpoint responding
- [ ] Payment intent creation tested
- [ ] Webhook signature verification working
- [ ] Error logging configured

## 📝 Important Notes

### Domain Configuration:
- **Custom domains remain active as long as your hosting account is active**
- **Free tiers**: Railway (500h/month), Render (750h/month) - enough for most use cases
- **To keep domain permanent**: Upgrade to paid plan ($5-20/month) or ensure usage stays within free limits

### Security:
- Always use HTTPS (automatic with Railway/Render)
- Keep webhook secrets secure
- Monitor webhook delivery success rates
- Set up error alerts

## 🆘 Troubleshooting

### Common Issues:
1. **"Cannot find module" errors**: Ensure `npm install` runs during deployment
2. **Webhook not receiving events**: Check webhook URL in Stripe Dashboard
3. **SSL errors**: Ensure HTTPS is enforced in your hosting platform
4. **Timeout errors**: Increase hosting plan or optimize server response times

### Support:
- Railway: [docs.railway.app](https://docs.railway.app)
- Render: [render.com/docs](https://render.com/docs)
- Stripe Webhooks: [stripe.com/docs/webhooks](https://stripe.com/docs/webhooks)

## 🎯 Next Steps

1. **Deploy to Railway/Render**
2. **Configure your domain**
3. **Test with real Stripe payments**
4. **Set up monitoring and alerts**
5. **Implement token burning logic** (TODO in current code)

---

**Deployment URL Format**: `https://your-project-name.railway.app` (Railway) or `https://your-app-name.onrender.com` (Render)

**Webhook URL**: `https://your-domain.com/api/webhooks/stripe`