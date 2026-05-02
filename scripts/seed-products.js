/**
 * Seed script — creates the 4 CurriculAI CV template products in Stripe.
 *
 * Run once after connecting the Stripe integration:
 *   node scripts/seed-products.js
 */

import 'dotenv/config';
import { getUncachableStripeClient } from '../apps/api/src/stripeClient.js';

const TEMPLATES = [
  {
    templateKey: 'simple',
    name: 'Simple CV',
    description: 'Clean, one-page CV template — perfect to get started.',
    price: 499, // €4.99
  },
  {
    templateKey: 'professional',
    name: 'Professional CV',
    description: 'Elegant dark header design, ATS-friendly and convincing.',
    price: 799, // €7.99
  },
  {
    templateKey: 'premium',
    name: 'Premium CV',
    description: 'Modern purple design with visual skills bars.',
    price: 999, // €9.99
  },
  {
    templateKey: 'premium-cover',
    name: 'Premium CV + Cover Letter',
    description: 'Full CV with matching cover letter — both AI-generated.',
    price: 1299, // €12.99
  },
];

async function seedProducts() {
  try {
    const stripe = await getUncachableStripeClient();
    console.log('Connected to Stripe. Creating products...\n');

    for (const tpl of TEMPLATES) {
      // Check if product already exists
      const existing = await stripe.products.search({
        query: `metadata['templateKey']:'${tpl.templateKey}' AND active:'true'`,
      });

      if (existing.data.length > 0) {
        const p = existing.data[0];
        console.log(`✓ Already exists: ${tpl.name} (${p.id})`);
        continue;
      }

      const product = await stripe.products.create({
        name: tpl.name,
        description: tpl.description,
        metadata: { templateKey: tpl.templateKey },
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: tpl.price,
        currency: 'eur',
      });

      console.log(`✓ Created: ${tpl.name} — €${(tpl.price / 100).toFixed(2)} (price: ${price.id})`);
    }

    console.log('\nAll products seeded successfully!');
  } catch (err) {
    console.error('Error seeding products:', err.message);
    process.exit(1);
  }
}

seedProducts();
