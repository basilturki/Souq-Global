import { Hono } from "hono";

interface Env {
  DB: D1Database;
  MOCHA_USERS_SERVICE_API_URL: string;
  MOCHA_USERS_SERVICE_API_KEY: string;
}
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";

const app = new Hono<{ Bindings: Env }>();

// Auth routes
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Business routes
app.get('/api/businesses/my', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM businesses WHERE user_id = ? ORDER BY created_at DESC"
  ).bind(user.id).all();
  
  return c.json(results);
});

app.post('/api/businesses', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const body = await c.req.json();
  
  const { name, description, city, industry, phone, website } = body;
  
  if (!name) {
    return c.json({ error: "Business name is required" }, 400);
  }
  
  const result = await c.env.DB.prepare(
    `INSERT INTO businesses (user_id, name, description, city, industry, phone, website, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
  ).bind(user.id, name, description, city, industry, phone, website).run();
  
  const business = await c.env.DB.prepare(
    "SELECT * FROM businesses WHERE id = ?"
  ).bind(result.meta.last_row_id).first();
  
  return c.json(business, 201);
});

// Product routes
app.get('/api/products', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT p.*, b.name as business_name, b.city, b.country 
     FROM products p 
     JOIN businesses b ON p.business_id = b.id 
     WHERE p.availability_status = 'available'
     ORDER BY p.created_at DESC 
     LIMIT 50`
  ).all();
  
  return c.json(results);
});

app.get('/api/businesses/:businessId/products', async (c) => {
  const businessId = c.req.param('businessId');
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM products WHERE business_id = ? ORDER BY created_at DESC"
  ).bind(businessId).all();
  
  return c.json(results);
});

app.post('/api/businesses/:businessId/products', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const businessId = c.req.param('businessId');
  
  // Verify business ownership
  const business = await c.env.DB.prepare(
    "SELECT * FROM businesses WHERE id = ? AND user_id = ?"
  ).bind(businessId, user.id).first();
  
  if (!business) {
    return c.json({ error: "Business not found or unauthorized" }, 404);
  }
  
  const body = await c.req.json();
  const { name, description, category, price, currency, minimum_order_quantity, image_url } = body;
  
  if (!name) {
    return c.json({ error: "Product name is required" }, 400);
  }
  
  const result = await c.env.DB.prepare(
    `INSERT INTO products (business_id, name, description, category, price, currency, minimum_order_quantity, image_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
  ).bind(businessId, name, description, category, price, currency || 'SAR', minimum_order_quantity || 1, image_url).run();
  
  const product = await c.env.DB.prepare(
    "SELECT * FROM products WHERE id = ?"
  ).bind(result.meta.last_row_id).first();
  
  return c.json(product, 201);
});

// Vendor routes
app.get('/api/vendors', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT b.*, 
     COUNT(p.id) as product_count,
     4.8 as avg_rating,
     0 as total_inquiries
     FROM businesses b 
     LEFT JOIN products p ON b.id = p.business_id
     WHERE b.is_verified = 1
     GROUP BY b.id
     ORDER BY b.created_at DESC`
  ).all();
  
  return c.json(results);
});

// Inquiry routes
app.post('/api/inquiries', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const body = await c.req.json();
  
  const { business_id, product_id, message, contact_email, contact_phone } = body;
  
  if (!business_id || !message) {
    return c.json({ error: "Business ID and message are required" }, 400);
  }
  
  const result = await c.env.DB.prepare(
    `INSERT INTO buyer_inquiries (buyer_user_id, business_id, product_id, message, contact_email, contact_phone, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
  ).bind(user.id, business_id, product_id, message, contact_email, contact_phone).run();
  
  const inquiry = await c.env.DB.prepare(
    "SELECT * FROM buyer_inquiries WHERE id = ?"
  ).bind(result.meta.last_row_id).first();
  
  return c.json(inquiry, 201);
});

app.get('/api/businesses/:businessId/inquiries', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const businessId = c.req.param('businessId');
  
  // Verify business ownership
  const business = await c.env.DB.prepare(
    "SELECT * FROM businesses WHERE id = ? AND user_id = ?"
  ).bind(businessId, user.id).first();
  
  if (!business) {
    return c.json({ error: "Business not found or unauthorized" }, 404);
  }
  
  const { results } = await c.env.DB.prepare(
    `SELECT i.*, p.name as product_name 
     FROM buyer_inquiries i 
     LEFT JOIN products p ON i.product_id = p.id 
     WHERE i.business_id = ? 
     ORDER BY i.created_at DESC`
  ).bind(businessId).all();
  
  return c.json(results);
});

// Export Assistant endpoints
app.get("/api/export-documents", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const stmt = c.env.DB.prepare(`
    SELECT ed.* FROM export_documents ed
    JOIN businesses b ON ed.business_id = b.id
    WHERE b.user_id = ?
    ORDER BY ed.created_at DESC
  `);
  const { results } = await stmt.bind(user.id).all();
  return c.json(results);
});

app.get("/api/shipments", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const stmt = c.env.DB.prepare(`
    SELECT s.* FROM shipments s
    JOIN businesses b ON s.business_id = b.id
    WHERE b.user_id = ?
    ORDER BY s.created_at DESC
  `);
  const { results } = await stmt.bind(user.id).all();
  return c.json(results);
});

// Training endpoints
app.get("/api/training-modules", async (c) => {
  const stmt = c.env.DB.prepare(`
    SELECT * FROM training_modules 
    WHERE is_published = 1 
    ORDER BY category, title
  `);
  const { results } = await stmt.all();
  return c.json(results);
});

app.get("/api/training-progress", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const stmt = c.env.DB.prepare(`
    SELECT * FROM user_training_progress 
    WHERE user_id = ?
    ORDER BY last_accessed_at DESC
  `);
  const { results } = await stmt.bind(user.id).all();
  return c.json(results);
});

// Finance applications endpoints
app.get("/api/finance-applications", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const stmt = c.env.DB.prepare(`
    SELECT fa.* FROM finance_applications fa
    JOIN businesses b ON fa.business_id = b.id
    WHERE b.user_id = ?
    ORDER BY fa.created_at DESC
  `);
  const { results } = await stmt.bind(user.id).all();
  return c.json(results);
});

// AI consultation endpoints
app.post("/api/ai-consultation", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const { business_id, consultation_type, query } = await c.req.json();
  
  // Simple AI response simulation (in production, integrate with actual AI service)
  const aiResponse = generateAIResponse(query, consultation_type);

  const stmt = c.env.DB.prepare(`
    INSERT INTO ai_consultations (user_id, business_id, consultation_type, query, ai_response, is_resolved, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  const result = await stmt.bind(user.id, business_id, consultation_type, query, aiResponse, 1).run();
  
  return c.json({
    id: result.meta.last_row_id,
    query,
    ai_response: aiResponse,
    consultation_type
  });
});

// Admin middleware for role-based access
const adminMiddleware = async (c: any, next: any) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  // Check if user is admin
  const adminUser = await c.env.DB.prepare(
    "SELECT * FROM admin_users WHERE email = ? AND is_active = 1"
  ).bind(user.email).first();

  if (!adminUser) {
    return c.json({ error: "Admin access required" }, 403);
  }

  c.set('adminUser', adminUser);
  await next();
};

// Enhanced product routes with categories
app.get('/api/product-categories', async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM product_categories WHERE is_active = 1 ORDER BY sort_order, name"
  ).all();
  
  return c.json(results);
});

// Admin routes
app.get('/api/admin/users', authMiddleware, adminMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT b.*, COUNT(p.id) as product_count, COUNT(bi.id) as inquiry_count
     FROM businesses b 
     LEFT JOIN products p ON b.id = p.business_id
     LEFT JOIN buyer_inquiries bi ON b.id = bi.business_id
     GROUP BY b.id
     ORDER BY b.created_at DESC 
     LIMIT 100`
  ).all();
  
  return c.json(results);
});

app.put('/api/admin/businesses/:id/verify', authMiddleware, adminMiddleware, async (c) => {
  const businessId = c.req.param('id');
  const { is_verified, admin_notes } = await c.req.json();
  
  await c.env.DB.prepare(
    "UPDATE businesses SET is_verified = ?, admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
  ).bind(is_verified, admin_notes, businessId).run();
  
  return c.json({ success: true });
});

app.get('/api/admin/analytics', authMiddleware, adminMiddleware, async (c) => {
  const totalBusinesses = await c.env.DB.prepare("SELECT COUNT(*) as count FROM businesses").first();
  const totalProducts = await c.env.DB.prepare("SELECT COUNT(*) as count FROM products").first();
  const totalInquiries = await c.env.DB.prepare("SELECT COUNT(*) as count FROM buyer_inquiries").first();
  const totalInvestors = await c.env.DB.prepare("SELECT COUNT(*) as count FROM investors").first();
  const verifiedBusinesses = await c.env.DB.prepare("SELECT COUNT(*) as count FROM businesses WHERE is_verified = 1").first();
  
  return c.json({
    totalBusinesses: totalBusinesses?.count || 0,
    totalProducts: totalProducts?.count || 0,
    totalInquiries: totalInquiries?.count || 0,
    totalInvestors: totalInvestors?.count || 0,
    verifiedBusinesses: verifiedBusinesses?.count || 0,
  });
});

// Investor routes
app.get('/api/investors', async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM investors WHERE is_verified = 1 ORDER BY total_investments_made DESC, created_at DESC"
  ).all();
  
  return c.json(results);
});

app.post('/api/investors', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  const body = await c.req.json();
  const { 
    name, company_name, investment_focus, minimum_investment_amount, 
    maximum_investment_amount, currency, preferred_regions, contact_email,
    phone, website, linkedin_url, bio 
  } = body;
  
  if (!name || !contact_email) {
    return c.json({ error: "Name and contact email are required" }, 400);
  }
  
  const result = await c.env.DB.prepare(
    `INSERT INTO investors (
      user_id, name, company_name, investment_focus, minimum_investment_amount,
      maximum_investment_amount, currency, preferred_regions, contact_email,
      phone, website, linkedin_url, bio, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
  ).bind(
    user.id, name, company_name, investment_focus, minimum_investment_amount,
    maximum_investment_amount, currency || 'SAR', preferred_regions, contact_email,
    phone, website, linkedin_url, bio
  ).run();
  
  const investor = await c.env.DB.prepare(
    "SELECT * FROM investors WHERE id = ?"
  ).bind(result.meta.last_row_id).first();
  
  return c.json(investor, 201);
});

// Investment opportunity routes
app.get('/api/investment-opportunities', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT io.*, b.name as business_name, b.city, b.country, b.industry
     FROM investment_opportunities io
     JOIN businesses b ON io.business_id = b.id
     WHERE io.status = 'open' AND b.is_verified = 1
     ORDER BY io.created_at DESC`
  ).all();
  
  return c.json(results);
});

app.post('/api/investment-opportunities', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  const body = await c.req.json();
  const { 
    business_id, title, description, investment_type, funding_goal,
    minimum_investment, currency, expected_roi, investment_term_months,
    use_of_funds, deadline_date
  } = body;
  
  // Verify business ownership
  const business = await c.env.DB.prepare(
    "SELECT * FROM businesses WHERE id = ? AND user_id = ?"
  ).bind(business_id, user.id).first();
  
  if (!business) {
    return c.json({ error: "Business not found or unauthorized" }, 404);
  }
  
  if (!title || !funding_goal) {
    return c.json({ error: "Title and funding goal are required" }, 400);
  }
  
  const result = await c.env.DB.prepare(
    `INSERT INTO investment_opportunities (
      business_id, title, description, investment_type, funding_goal,
      minimum_investment, currency, expected_roi, investment_term_months,
      use_of_funds, deadline_date, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
  ).bind(
    business_id, title, description, investment_type, funding_goal,
    minimum_investment, currency || 'SAR', expected_roi, investment_term_months,
    use_of_funds, deadline_date
  ).run();
  
  const opportunity = await c.env.DB.prepare(
    "SELECT * FROM investment_opportunities WHERE id = ?"
  ).bind(result.meta.last_row_id).first();
  
  return c.json(opportunity, 201);
});

// Investment routes
app.post('/api/investments', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  const { opportunity_id, amount, notes } = await c.req.json();
  
  // Verify user is an investor
  const investor = await c.env.DB.prepare(
    "SELECT * FROM investors WHERE user_id = ?"
  ).bind(user.id).first();
  
  if (!investor) {
    return c.json({ error: "Investor profile required" }, 400);
  }
  
  // Verify opportunity exists and is open
  const opportunity = await c.env.DB.prepare(
    "SELECT * FROM investment_opportunities WHERE id = ? AND status = 'open'"
  ).bind(opportunity_id).first();
  
  if (!opportunity) {
    return c.json({ error: "Investment opportunity not found or closed" }, 404);
  }
  
  const result = await c.env.DB.prepare(
    `INSERT INTO investments (
      investor_id, opportunity_id, amount, currency, investment_date, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, date('now'), ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
  ).bind(investor.id, opportunity_id, amount, opportunity.currency, notes).run();
  
  // Update opportunity funding
  await c.env.DB.prepare(
    `UPDATE investment_opportunities 
     SET current_funding = current_funding + ?, investor_count = investor_count + 1, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  ).bind(amount, opportunity_id).run();
  
  const investment = await c.env.DB.prepare(
    "SELECT * FROM investments WHERE id = ?"
  ).bind(result.meta.last_row_id).first();
  
  return c.json(investment, 201);
});

// Enhanced product routes with better search and filtering
app.get('/api/products/featured', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT p.*, b.name as business_name, b.city, b.country, pc.name as category_name
     FROM products p 
     JOIN businesses b ON p.business_id = b.id 
     LEFT JOIN product_categories pc ON p.category = pc.name
     WHERE p.availability_status = 'available' AND p.is_featured = 1 AND b.is_verified = 1
     ORDER BY p.view_count DESC, p.created_at DESC 
     LIMIT 20`
  ).all();
  
  return c.json(results);
});

app.get('/api/products/search', async (c) => {
  const query = c.req.query('q') || '';
  const category = c.req.query('category') || '';
  const minPrice = c.req.query('min_price') || '';
  const maxPrice = c.req.query('max_price') || '';
  const country = c.req.query('country') || '';
  
  let sql = `SELECT p.*, b.name as business_name, b.city, b.country, b.is_verified 
             FROM products p 
             JOIN businesses b ON p.business_id = b.id 
             WHERE p.availability_status = 'available'`;
  const params: any[] = [];
  
  if (query) {
    sql += ` AND (p.name LIKE ? OR p.description LIKE ? OR p.tags LIKE ?)`;
    const searchTerm = `%${query}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }
  
  if (category) {
    sql += ` AND p.category = ?`;
    params.push(category);
  }
  
  if (minPrice) {
    sql += ` AND p.price >= ?`;
    params.push(parseFloat(minPrice));
  }
  
  if (maxPrice) {
    sql += ` AND p.price <= ?`;
    params.push(parseFloat(maxPrice));
  }
  
  if (country) {
    sql += ` AND b.country = ?`;
    params.push(country);
  }
  
  sql += ` ORDER BY b.is_verified DESC, p.is_featured DESC, p.view_count DESC, p.created_at DESC LIMIT 50`;
  
  const { results } = await c.env.DB.prepare(sql).bind(...params).all();
  return c.json(results);
});

// Track product views
app.post('/api/products/:id/view', async (c) => {
  const productId = c.req.param('id');
  
  await c.env.DB.prepare(
    "UPDATE products SET view_count = view_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
  ).bind(productId).run();
  
  return c.json({ success: true });
});

export default app;

// Simple AI response generation (replace with actual AI integration)
function generateAIResponse(_query: string, type: string): string {
  const responses: { [key: string]: string[] } = {
    export_guidance: [
      "Based on your query about export procedures, I recommend starting with proper documentation. Ensure you have a commercial invoice, packing list, and certificate of origin.",
      "For successful exports from Saudi Arabia, consider partnering with a freight forwarder who understands local regulations and can help with customs clearance.",
      "Export licensing requirements vary by product category. Check with SASO (Saudi Standards Organization) for specific requirements for your products."
    ],
    document_help: [
      "For commercial invoices, ensure you include: buyer and seller details, product descriptions, quantities, unit prices, total value, and Incoterms.",
      "Certificates of origin must be issued by an authorized chamber of commerce. Plan for 2-3 business days processing time.",
      "Packing lists should detail each item, dimensions, weight, and packaging materials used for customs clearance."
    ],
    market_research: [
      "Consider markets with growing demand for Saudi products: UAE, Kuwait, Bahrain for regional trade, and USA, Germany, UK for international expansion.",
      "Research import regulations and tariffs in your target markets. Many countries have preferential trade agreements with Saudi Arabia.",
      "Use trade shows and B2B platforms to identify potential buyers and understand market preferences."
    ]
  };

  const typeResponses = responses[type] || responses.export_guidance;
  return typeResponses[Math.floor(Math.random() * typeResponses.length)];
}
