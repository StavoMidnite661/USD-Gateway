require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Create Payment Intent
app.post('/api/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'usd', orderId, merchantId, payerWallet, tokenAmount } = req.body;

    if (!amount || !orderId || !payerWallet || !tokenAmount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create payment intent with metadata
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: {
        order_id: orderId,
        merchant_id: merchantId,
        payer_wallet: payerWallet,
        token_amount: tokenAmount.toString(),
        gateway: 'usd-gateway',
        timestamp: new Date().toISOString()
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Payment Intent Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Simulate balance check (in production, this would query blockchain)
app.post('/api/check-balance', async (req, res) => {
  try {
    const { walletAddress, requiredAmount } = req.body;

    if (!walletAddress || !requiredAmount) {
      return res.status(400).json({ error: 'Missing wallet address or required amount' });
    }

    // Simulate balance check - in production, query Polygon blockchain
    const mockBalance = 1500.0;
    const hasEnough = mockBalance >= parseFloat(requiredAmount);

    res.json({
      balance: mockBalance,
      required: parseFloat(requiredAmount),
      hasEnoughBalance: hasEnough,
      walletAddress
    });
  } catch (error) {
    console.error('Balance Check Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Webhook handler (for Stripe webhooks)
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    if (process.env.STRIPE_WEBHOOK_SECRET) {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } else {
      // If no webhook secret, just parse the body (dev mode only)
      event = JSON.parse(req.body);
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log('✅ Payment succeeded:', paymentIntent.id);
        console.log('   Order ID:', paymentIntent.metadata.order_id);
        console.log('   Amount:', paymentIntent.amount / 100, paymentIntent.currency.toUpperCase());
        console.log('   Wallet:', paymentIntent.metadata.payer_wallet);
        console.log('   Tokens to burn:', paymentIntent.metadata.token_amount, 'POSCR');
        
        // TODO: Trigger token burning on Polygon blockchain
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        console.log('❌ Payment failed:', failedPayment.id);
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook Error:', error.message);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
});

// Webhook testing endpoints
app.get('/api/webhooks/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    endpoint: '/api/webhooks/stripe',
    timestamp: new Date().toISOString()
  });
});

// Store recent webhook events in memory for testing
const recentEvents = [];
const MAX_EVENTS = 10;

app.get('/api/webhooks/recent', (req, res) => {
  res.json(recentEvents);
});

// Test webhook endpoint (for testing tool)
app.post('/api/test-webhook', async (req, res) => {
  try {
    const { url, payload } = req.body;
    
    if (!url || !payload) {
      return res.status(400).json({ error: 'Missing URL or payload' });
    }

    console.log('🧪 Test webhook to:', url);
    console.log('📦 Payload:', JSON.stringify(payload, null, 2));

    // Store event for testing
    recentEvents.unshift({
      ...payload,
      timestamp: new Date().toISOString(),
      status: 'sent_for_testing'
    });

    // Keep only recent events
    if (recentEvents.length > MAX_EVENTS) {
      recentEvents.splice(MAX_EVENTS);
    }

    res.json({ 
      success: true, 
      message: 'Test webhook stored',
      event_id: payload.id || `evt_${Date.now()}`
    });
  } catch (error) {
    console.error('Test webhook error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Serve webhook tester
app.get('/webhook-tester', (req, res) => {
  res.sendFile(__dirname + '/public/webhook-tester.html');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 USD Gateway Live Server running on port ${PORT}`);
  console.log(`📡 Stripe Live Mode: ${process.env.STRIPE_SECRET_KEY?.startsWith('sk_live_') ? 'YES ✅' : 'NO (Test Mode)'}`);
  console.log(`🌐 Ready to accept payments!`);
});
