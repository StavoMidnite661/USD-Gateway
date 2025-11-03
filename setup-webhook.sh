#!/bin/bash

# Stripe Webhook Setup Helper Script
# This script helps set up webhooks for the USD Gateway

echo "🚀 USD Gateway Webhook Setup"
echo "=================================="
echo ""

# Check if we're in the right directory
if [ ! -f "server.js" ]; then
    echo "❌ Error: Please run this script from the live-gateway directory"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  Creating .env file from example..."
    cat > .env << 'EOF'
STRIPE_SECRET_KEY=sk_live_your_live_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
PORT=3000
NODE_ENV=production
EOF
    echo "📝 Please edit .env file with your actual Stripe keys"
fi

# Check if Stripe CLI is installed
if command -v stripe &> /dev/null; then
    echo "✅ Stripe CLI found"
else
    echo "⚠️  Stripe CLI not found. Install with:"
    echo "   curl -s https://packages.stripe.dev/api/security/keypair/stripe-cli/gpg | sudo gpg --dearmor -o /usr/share/keyrings/stripe.gpg"
    echo "   echo 'deb [signed-by=/usr/share/keyrings/stripe.gpg] https://packages.stripe.dev/stripe-cli-deb stable all' | sudo tee /etc/apt/sources.list.d/stripe-cli.list"
    echo "   sudo apt update && sudo apt install stripe"
fi

echo ""
echo "📋 Webhook Setup Steps:"
echo "1. Add webhook endpoint URL to Stripe Dashboard:"
echo "   https://your-domain.com/api/webhooks/stripe"
echo ""
echo "2. Set webhook secret in .env:"
echo "   STRIPE_WEBHOOK_SECRET=whsec_..."
echo ""
echo "3. Test with Stripe CLI (when installed):"
echo "   stripe listen --forward-to localhost:3000/api/webhooks/stripe"
echo "   stripe trigger payment_intent.succeeded"
echo ""
echo "4. Monitor webhooks in Stripe Dashboard → Events"
echo ""

# Function to start webhook listener
start_webhook_listener() {
    if command -v stripe &> /dev/null; then
        echo "🎯 Starting webhook listener..."
        stripe listen --forward-to localhost:3000/api/webhooks/stripe
    else
        echo "❌ Stripe CLI not installed"
    fi
}

# Function to test webhook
test_webhook() {
    if command -v stripe &> /dev/null; then
        echo "🧪 Triggering test webhook..."
        stripe trigger payment_intent.succeeded
    else
        echo "❌ Stripe CLI not installed"
    fi
}

# Function to start server
start_server() {
    echo "🚀 Starting USD Gateway server..."
    node server.js
}

echo "Available commands:"
echo "  ./setup-webhook.sh listener    - Start webhook listener"
echo "  ./setup-webhook.sh test         - Trigger test webhook"
echo "  ./setup-webhook.sh start        - Start server"
echo ""

# Menu selection
case "$1" in
    "listener")
        start_webhook_listener
        ;;
    "test")
        test_webhook
        ;;
    "start")
        start_server
        ;;
    *)
        echo "Usage: $0 {listener|test|start}"
        exit 1
        ;;
esac
