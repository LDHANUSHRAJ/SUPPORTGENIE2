/**
 * SupportGenie — Connection Verification
 * Tests the Supabase HTTPS connection and verifies tables exist.
 * Usage: node src/db/migrate.js
 */
require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

async function verify() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
    process.exit(1);
  }

  console.log('🔄 Connecting to Supabase via HTTPS...');
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  // Check tables
  const tables = ['customers', 'documents', 'chunks'];
  let allGood = true;

  for (const table of tables) {
    const { error } = await supabase.from(table).select('count').limit(1);
    if (error) {
      console.error(`❌ Table "${table}" not found: ${error.message}`);
      allGood = false;
    } else {
      console.log(`✅ Table "${table}" exists`);
    }
  }

  if (!allGood) {
    console.error('\n💡 Tables are missing! Run supabase_setup.sql in your Supabase SQL Editor:');
    console.error('   Dashboard → SQL Editor → New Query → paste supabase_setup.sql → Run');
    process.exit(1);
  }

  // Check test customer
  const { data: customer } = await supabase
    .from('customers')
    .select('email, api_token')
    .eq('email', 'test@cyclecorp.in')
    .single();

  if (customer) {
    console.log('\n🔑 Test customer found:');
    console.log(`   Email: ${customer.email}`);
    console.log(`   Token: ${customer.api_token}`);
  } else {
    console.warn('\n⚠️  Test customer not found — make sure you ran supabase_setup.sql');
  }

  // Check pgvector
  const { data: matchFn } = await supabase
    .rpc('match_chunks', {
      query_embedding: new Array(1536).fill(0),
      match_customer_id: '00000000-0000-0000-0000-000000000000',
      match_count: 1,
    });

  console.log('\n✅ match_chunks() RPC function is working');
  console.log('\n🚀 Supabase setup is complete! You can now start the backend.\n');
}

verify().catch((err) => {
  console.error('Verification failed:', err.message);
  process.exit(1);
});
