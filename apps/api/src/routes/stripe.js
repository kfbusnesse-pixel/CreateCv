import { Router } from 'express';
import { getUncachableStripeClient } from '../stripeClient.js';

const router = Router();

// List all active products with their prices
router.get('/products', async (_req, res) => {
  try {
    const stripe = await getUncachableStripeClient();
    const products = await stripe.products.list({ active: true, limit: 20 });
    const result = [];

    for (const product of products.data) {
      const prices = await stripe.prices.list({ product: product.id, active: true });
      result.push({
        id: product.id,
        name: product.name,
        description: product.description,
        metadata: product.metadata,
        prices: prices.data.map(p => ({
          id: p.id,
          unit_amount: p.unit_amount,
          currency: p.currency,
        })),
      });
    }

    res.json({ data: result });
  } catch (error) {
    console.error('Error listing products:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create Stripe Checkout session for a one-time payment
router.post('/checkout', async (req, res) => {
  try {
    const { templateKey } = req.body;
    if (!templateKey) {
      return res.status(400).json({ error: 'templateKey is required' });
    }

    const stripe = await getUncachableStripeClient();

    // List all active products and find by metadata.templateKey
    const allProducts = await stripe.products.list({ active: true, limit: 100 });
    const product = allProducts.data.find(p => p.metadata?.templateKey === templateKey);

    if (!product) {
      return res.status(404).json({ error: `Product not found for template: ${templateKey}` });
    }

    const prices = await stripe.prices.list({ product: product.id, active: true, limit: 1 });

    if (!prices.data.length) {
      return res.status(404).json({ error: 'No price found for this product' });
    }

    const priceId = prices.data[0].id;

    // Build success/cancel URLs — prefer the origin of the actual request
    // so Stripe redirects back to the same domain the user is on (preserves localStorage).
    let baseUrl = req.headers.origin;
    if (!baseUrl) {
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      const proto = req.headers['x-forwarded-proto'] || (host?.includes('localhost') ? 'http' : 'https');
      baseUrl = host ? `${proto}://${host}` : 'http://localhost:5000';
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'payment',
      // Automatic capture: the card is charged immediately on checkout success.
      // This guarantees revenue (no risk of an authorized-but-uncaptured payment
      // expiring after 7 days if the user never clicks download).
      payment_intent_data: {
        metadata: { templateKey },
      },
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&template=${templateKey}`,
      cancel_url: `${baseUrl}/pricing`,
      metadata: { templateKey },
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get checkout session details (for success page)
router.get('/checkout/session/:sessionId', async (req, res) => {
  try {
    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId, {
      expand: ['payment_intent'],
    });
    const pi = session.payment_intent && typeof session.payment_intent === 'object'
      ? session.payment_intent
      : null;
    res.json({
      // 'paid' = Stripe Checkout completed; with manual capture this means "authorized"
      status: session.payment_status,
      customerEmail: session.customer_details?.email,
      templateKey: session.metadata?.templateKey,
      amountTotal: session.amount_total,
      currency: session.currency,
      // 'requires_capture' = authorized, awaiting download. 'succeeded' = already captured.
      paymentIntentStatus: pi?.status || null,
    });
  } catch (error) {
    console.error('Error retrieving session:', error);
    res.status(500).json({ error: error.message });
  }
});

// Capture the previously-authorized PaymentIntent — called when the user actually downloads.
router.post('/capture/:sessionId', async (req, res) => {
  try {
    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    if (!session.payment_intent) {
      return res.status(400).json({ error: 'No payment intent for this session' });
    }
    const pi = await stripe.paymentIntents.retrieve(session.payment_intent);

    // Idempotent: if already captured, return success
    if (pi.status === 'succeeded') {
      return res.json({ status: 'succeeded', alreadyCaptured: true });
    }
    if (pi.status !== 'requires_capture') {
      return res.status(400).json({
        error: `Cannot capture payment in status: ${pi.status}`,
      });
    }

    const captured = await stripe.paymentIntents.capture(session.payment_intent);
    res.json({ status: captured.status, amount: captured.amount_received });
  } catch (error) {
    console.error('Capture error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
