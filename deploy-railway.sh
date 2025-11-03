#!/bin/bash

# 🚀 USD Gateway Live - Railway Deployment Script
# Run this script locally to deploy your server to Railway

echo "🚀 Deploying USD Gateway Live to Railway..."
echo "============================================"

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Login to Railway
echo "🔐 Please login to Railway..."
railway login

# Initialize Railway project
echo "📦 Initializing Railway project..."
railway init --name usd-gateway-live

# Deploy to Railway
echo "🚀 Deploying to Railway..."
railway up

# Get deployment URL
echo "✅ Deployment complete!"
echo "📊 Getting deployment info..."
railway status

echo ""
echo "🎉 SUCCESS! Your server is deployed to Railway."
echo ""
echo "📋 Next Steps:"
echo "1. Copy the Railway deployment URL above"
echo "2. Go to Railway Dashboard → Variables"
echo "3. Add your Stripe API keys:"
echo "   - STRIPE_SECRET_KEY=sk_live_your_key"
echo "   - STRIPE_PUBLISHABLE_KEY=pk_live_your_key"
echo "   - STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret"
echo "4. Configure webhook in Stripe Dashboard"
echo ""
echo "🔗 Webhook URL Format:"
echo "   https://your-railway-app.railway.app/api/webhooks/stripe"
echo ""
echo "📖 For custom domain setup, see DEPLOYMENT.md"