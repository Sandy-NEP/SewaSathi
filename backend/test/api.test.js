import assert from 'assert';
import app from '../src/app.js';
import { initDb } from '../src/config/database.js';
import http from 'http';

// Simple lightweight test runner using Node's native assert and http request helper
let server;
let baseUrl;

const request = async (method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(`${baseUrl}${path}`);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      url,
      {
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch (e) {
            parsed = data;
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      }
    );

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

async function runTests() {
  console.log('--- STARTING HANDYPRO FULL STACK API INTEGRATION TESTS ---');

  // Initialize DB and server
  await initDb();
  server = app.listen(0);
  const port = server.address().port;
  baseUrl = `http://localhost:${port}`;
  console.log(`Test server running at ${baseUrl}`);

  let customerToken;
  let customerUser;
  let providerToken;
  let providerProfileId;
  let adminToken;
  let categoryId;
  let serviceId;
  let bookingId;

  try {
    // 1. Health check
    console.log('Test 1: Health check');
    const health = await request('GET', '/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.body.success, true);
    console.log('✓ Health check passed');

    // 2. Admin Login
    console.log('Test 2: Admin Login');
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@handypro.com',
      password: 'Password123!',
    });
    assert.strictEqual(adminLogin.status, 200);
    assert.strictEqual(adminLogin.body.success, true);
    assert.strictEqual(adminLogin.body.data.user.role, 'admin');
    adminToken = adminLogin.body.data.token;
    console.log('✓ Admin login passed');

    // 3. User Registration (New Customer)
    console.log('Test 3: Customer Registration');
    const customerReg = await request('POST', '/api/auth/register', {
      full_name: 'Anil Kumar',
      email: `anil.customer.${Date.now()}@handypro.com`,
      password: 'Password123!',
      phone: `+977-98${Math.floor(10000000 + Math.random() * 90000000)}`,
      city: 'Kathmandu',
      district: 'Kathmandu',
    });
    assert.strictEqual(customerReg.status, 201);
    assert.strictEqual(customerReg.body.success, true);
    customerToken = customerReg.body.data.token;
    customerUser = customerReg.body.data.user;
    console.log('✓ Customer registration passed');

    // 4. Duplicate Email Registration Prevention
    console.log('Test 4: Duplicate Email Rejection');
    const duplicateReg = await request('POST', '/api/auth/register', {
      full_name: 'Imposter',
      email: customerUser.email,
      password: 'Password123!',
    });
    assert.strictEqual(duplicateReg.status, 409);
    assert.strictEqual(duplicateReg.body.success, false);
    console.log('✓ Duplicate email rejection verified');

    // 5. Get Service Categories
    console.log('Test 5: Fetch Service Categories');
    const catRes = await request('GET', '/api/services/categories');
    assert.strictEqual(catRes.status, 200);
    assert.strictEqual(catRes.body.success, true);
    assert.ok(catRes.body.data.length >= 11, 'Should have at least 11 initial service categories');
    categoryId = catRes.body.data[0].id; // Plumber
    console.log(`✓ Fetched ${catRes.body.data.length} categories (Initial Plumber ID: ${categoryId})`);

    // 6. User Registration (New Provider)
    console.log('Test 6: User applies to become provider');
    const providerReg = await request('POST', '/api/auth/register', {
      full_name: 'Devendra Shrestha (Electrician)',
      email: `devendra.${Date.now()}@handypro.com`,
      password: 'Password123!',
      phone: `+977-98${Math.floor(10000000 + Math.random() * 90000000)}`,
      city: 'Lalitpur',
      district: 'Lalitpur',
    });
    assert.strictEqual(providerReg.status, 201);
    providerToken = providerReg.body.data.token;

    // Apply to become provider
    const applyRes = await request(
      'POST',
      '/api/providers/apply',
      {
        category_id: categoryId,
        service_title: 'Expert Home Wiring & Switch Repair',
        service_description: 'Fast and reliable domestic electrical troubleshooting and repair.',
        experience_years: 7,
        starting_price: 650,
        pricing_type: 'starting_from',
        service_areas: [{ city: 'Lalitpur', district: 'Lalitpur', area_name: 'Jawalakhel, Patan', radius_km: 15 }],
        availability: [
          { day_of_week: 1, start_time: '08:00:00', end_time: '18:00:00', is_available: true },
          { day_of_week: 2, start_time: '08:00:00', end_time: '18:00:00', is_available: true },
        ],
        documents: [{ document_type: 'nid_front', file_path: 'provider-documents/devendra_nid_front.jpg' }],
      },
      providerToken
    );
    assert.strictEqual(applyRes.status, 201);
    assert.strictEqual(applyRes.body.data.verification_status, 'pending');
    providerProfileId = applyRes.body.data.id;
    console.log('✓ Provider application created with pending status');

    // 7. Prevent unapproved provider from receiving bookings
    console.log('Test 7: Unapproved provider booking prevention');
    const unapprovedBooking = await request(
      'POST',
      '/api/bookings',
      {
        provider_id: providerProfileId,
        issue_description: 'Circuit breaker trips constantly.',
        service_address: 'Kupondole, Lalitpur',
        scheduled_date: '2026-08-20',
        scheduled_start: '10:00:00',
      },
      customerToken
    );
    assert.strictEqual(unapprovedBooking.status, 400);
    assert.strictEqual(unapprovedBooking.body.success, false);
    console.log('✓ Unapproved provider cannot accept bookings');

    // 8. Admin reviews and approves provider
    console.log('Test 8: Admin approves provider application');
    const approveRes = await request(
      'PATCH',
      `/api/admin/providers/${providerProfileId}/approve`,
      { admin_note: 'Identity verified and certificates approved.' },
      adminToken
    );
    assert.strictEqual(approveRes.status, 200);
    assert.strictEqual(approveRes.body.data.verification_status, 'approved');
    console.log('✓ Admin provider approval verified');

    // 9. Approved provider appears in search results
    console.log('Test 9: Search providers');
    const searchRes = await request('GET', `/api/providers?search=Devendra`);
    assert.strictEqual(searchRes.status, 200);
    assert.ok(searchRes.body.data.providers.length >= 1);
    console.log('✓ Approved provider found in search');

    // 10. Customer books service with the approved provider
    console.log('Test 10: Customer creates booking with problem description');
    const bookRes = await request(
      'POST',
      '/api/bookings',
      {
        provider_id: providerProfileId,
        issue_description: 'Living room light fixture sparking and breaker trips.',
        service_address: 'Jhamsikhel, Lalitpur',
        city: 'Lalitpur',
        district: 'Lalitpur',
        scheduled_date: '2026-08-22',
        scheduled_start: '14:00:00',
        customer_note: 'Please bring testing meter and extra 16A breaker.',
        attachments: ['booking-issues/b1/fixture_spark.jpg'],
      },
      customerToken
    );
    assert.strictEqual(bookRes.status, 201);
    assert.strictEqual(bookRes.body.data.status, 'pending');
    bookingId = bookRes.body.data.id;
    console.log(`✓ Booking created successfully (ID: ${bookingId})`);

    // 11. Provider accepts booking
    console.log('Test 11: Provider accepts booking request');
    const acceptRes = await request(
      'PATCH',
      `/api/bookings/${bookingId}/status`,
      { status: 'accepted', provider_note: 'Accepted. Will arrive at 2:00 PM.' },
      providerToken
    );
    assert.strictEqual(acceptRes.status, 200);
    assert.strictEqual(acceptRes.body.data.status, 'accepted');
    console.log('✓ Booking transitioned to accepted');

    // 12. Provider starts and completes job
    console.log('Test 12: Provider marks job in_progress and then completed');
    const inProgressRes = await request(
      'PATCH',
      `/api/bookings/${bookingId}/status`,
      { status: 'in_progress' },
      providerToken
    );
    assert.strictEqual(inProgressRes.status, 200);
    assert.strictEqual(inProgressRes.body.data.status, 'in_progress');

    const completeRes = await request(
      'PATCH',
      `/api/bookings/${bookingId}/status`,
      { status: 'completed', final_price: 700, provider_note: 'Replaced shorted capacitor and tightened loose terminal.' },
      providerToken
    );
    assert.strictEqual(completeRes.status, 200);
    assert.strictEqual(completeRes.body.data.status, 'completed');
    assert.strictEqual(completeRes.body.data.final_price, 700);
    console.log('✓ Booking transitioned to completed');

    // 13. Customer writes a review
    console.log('Test 13: Customer submits 5-star review');
    const reviewRes = await request(
      'POST',
      '/api/reviews',
      {
        booking_id: bookingId,
        rating: 5,
        comment: 'Devendra fixed the sparking fixture in 20 minutes. Excellent electrical skills!',
      },
      customerToken
    );
    assert.strictEqual(reviewRes.status, 201);
    assert.strictEqual(reviewRes.body.data.rating, 5);
    console.log('✓ Review created successfully');

    // 14. Prevent duplicate review
    console.log('Test 14: Duplicate review rejection');
    const duplicateReview = await request(
      'POST',
      '/api/reviews',
      {
        booking_id: bookingId,
        rating: 4,
        comment: 'Another review attempt.',
      },
      customerToken
    );
    assert.strictEqual(duplicateReview.status, 409);
    console.log('✓ Duplicate review rejected');

    // 15. Check provider profile rating update
    console.log('Test 15: Verify provider rating recomputation');
    const profileRes = await request('GET', `/api/providers/${providerProfileId}`);
    assert.strictEqual(profileRes.status, 200);
    assert.strictEqual(Number(profileRes.body.data.average_rating), 5.0);
    assert.strictEqual(profileRes.body.data.total_reviews, 1);
    console.log('✓ Provider average rating is 5.0 with 1 review');

    // 16. Admin Dashboard statistics
    console.log('Test 16: Admin dashboard statistics aggregation');
    const statsRes = await request('GET', '/api/admin/dashboard', null, adminToken);
    assert.strictEqual(statsRes.status, 200);
    assert.ok(statsRes.body.data.totalUsers >= 2);
    assert.ok(statsRes.body.data.totalBookings >= 1);
    console.log('✓ Admin dashboard stats aggregated properly');

    // 17. Security: Non-admin blocked from admin endpoints
    console.log('Test 17: Non-admin blocked from admin endpoints');
    const forbiddenRes = await request('GET', '/api/admin/dashboard', null, customerToken);
    assert.strictEqual(forbiddenRes.status, 403);
    console.log('✓ Unauthorized admin access strictly forbidden (403)');

    console.log('====================================================');
    console.log(' ALL 17 INTEGRATION TESTS PASSED PERFECTLY!');
    console.log('====================================================');
    server.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    if (server) server.close();
    process.exit(1);
  }
}

runTests();
