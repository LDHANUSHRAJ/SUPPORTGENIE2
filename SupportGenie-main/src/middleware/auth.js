const supabase = require('../db/client');

/**
 * Auth middleware — validates Bearer token from the Authorization header.
 * Uses Supabase JS client (HTTPS) to query the customers table.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Missing or invalid Authorization header. Use: Bearer <token>',
      });
    }

    const token = authHeader.split(' ')[1];

    const { data: customer, error } = await supabase
      .from('customers')
      .select('*')
      .eq('api_token', token)
      .single();

    if (error || !customer) {
      // If tables don't exist yet, give a helpful message
      if (error?.message?.includes('relation') || error?.message?.includes('does not exist')) {
        return res.status(503).json({
          error: 'Database tables not found. Please run the setup SQL in Supabase SQL Editor first.',
          hint: 'Run supabase_setup.sql in Supabase Dashboard → SQL Editor',
        });
      }
      return res.status(401).json({ error: 'Invalid API token' });
    }

    req.customer = customer;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ error: 'Internal server error during authentication' });
  }
}

module.exports = authenticate;
