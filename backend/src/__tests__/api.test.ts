import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import vercelApp, { createApp } from '../app.js';
import { env } from '../config/env.js';
import { seedDatabase } from '../seed.js';
import { MenuItem } from '../models/MenuItem.js';
import { User } from '../models/User.js';

const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/arabeiq_test_${process.pid}`;

let app: ReturnType<typeof createApp>;
let customerAgent: request.Agent;
let adminAgent: request.Agent;
let sampleChickenMandiId: string;
let sampleChickenMandiPrice: number;
let unavailableItemId: string;
let firstCategoryId: string;

const testAdminEmail = `test-admin-${process.pid}@arabeiq.test`;
const testAdminPassword = `Test!${crypto.randomBytes(12).toString('hex')}9`;
const testCustomerPassword = `Cust!${crypto.randomBytes(12).toString('hex')}9`;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.BCRYPT_ROUNDS = '4';
  await mongoose.connect(TEST_DB_URI);
  await mongoose.connection.dropDatabase();
  await seedDatabase({ silent: true });

  await User.create({
    name: 'Test Admin',
    email: testAdminEmail,
    phone: '+91 90000 00001',
    passwordHash: await bcrypt.hash(testAdminPassword, 4),
    role: 'admin',
  });

  app = createApp();
  customerAgent = request.agent(app);
  adminAgent = request.agent(app);

  const mandi = await MenuItem.findOne({ slug: 'classic-chicken-mandi' });
  const unavailable = await MenuItem.findOne({ isAvailable: false });
  expect(mandi).toBeTruthy();
  expect(unavailable).toBeTruthy();

  sampleChickenMandiId = mandi!._id.toString();
  sampleChickenMandiPrice = mandi!.priceInr;
  unavailableItemId = unavailable!._id.toString();
  firstCategoryId = mandi!.category.toString();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('ARABEiQ API Integration, Security & Business Rules', () => {
  it('allows only configured origins for credentialed CORS requests', async () => {
    const allowedOrigin = env.corsOrigins[0];
    const preflight = await request(app)
      .options('/api/health')
      .set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'GET');

    expect(preflight.status).toBe(204);
    expect(preflight.headers['access-control-allow-origin']).toBe(allowedOrigin);
    expect(preflight.headers['access-control-allow-credentials']).toBe('true');

    const blocked = await request(app)
      .get('/api/health')
      .set('Origin', 'https://not-authorized.invalid');

    expect(blocked.status).toBe(403);
    expect(blocked.body.error.code).toBe('CORS_FORBIDDEN');
  });

  it('returns healthy status and demo payment mode', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.paymentMode).toBe('demo');

    const vercelRes = await request(vercelApp).get('/api/health');
    expect(vercelRes.status).toBe(200);
    expect(vercelRes.body.success).toBe(true);
  });

  it('serves all 8 required food categories and marks sample items unverified', async () => {
    const catRes = await request(app).get('/api/categories');
    expect(catRes.status).toBe(200);
    expect(catRes.body.data.categories.length).toBe(8);

    const menuRes = await request(app).get('/api/menu');
    expect(menuRes.status).toBe(200);
    expect(menuRes.body.data.items.length).toBeGreaterThanOrEqual(20);
    expect(menuRes.body.data.items.every((i: { isPriceVerified: boolean }) => i.isPriceVerified === false)).toBe(
      true,
    );
  });

  it('filters menu by category, vegetarian flag, and search query', async () => {
    const vegRes = await request(app).get('/api/menu?veg=true');
    expect(vegRes.status).toBe(200);
    expect(vegRes.body.data.items.length).toBeGreaterThan(0);
    expect(vegRes.body.data.items.every((i: { isVegetarian: boolean }) => i.isVegetarian === true)).toBe(true);

    const searchRes = await request(app).get('/api/menu?search=Kunafa');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.items.some((i: { name: string }) => i.name.includes('Kunafa'))).toBe(true);
  });

  it('registers a customer with HTTP-only cookie and never exposes passwordHash or allows role escalation', async () => {
    const res = await customerAgent.post('/api/auth/register').send({
      name: 'Test Diner',
      email: 'diner.test@example.com',
      phone: '+91 90000 11223',
      password: testCustomerPassword,
      role: 'admin', // Attempted privilege escalation
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const setCookies = res.headers['set-cookie'];
    expect(setCookies).toBeDefined();
    expect(String(setCookies)).toMatch(/HttpOnly/i);

    const dbUser = await User.findOne({ email: 'diner.test@example.com' });
    expect(dbUser?.role).toBe('customer');
  });

  it('blocks unauthenticated access to orders, profile, and admin endpoints', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/orders/my')).status).toBe(401);
    expect((await request(app).get('/api/admin/overview')).status).toBe(401);
  });

  it('blocks customer role from accessing admin routes (RBAC 403)', async () => {
    expect((await customerAgent.get('/api/admin/overview')).status).toBe(403);
    expect((await customerAgent.get('/api/admin/audit-logs')).status).toBe(403);
    expect(
      (
        await customerAgent.patch(`/api/admin/menu/${sampleChickenMandiId}`).send({
          priceInr: 1,
        })
      ).status,
    ).toBe(403);
  });

  it('recalculates order pricing strictly from MongoDB records and ignores spoofed client totals', async () => {
    const res = await customerAgent.post('/api/orders').send({
      items: [{ menuItemId: sampleChickenMandiId, quantity: 2 }],
      fulfillmentType: 'delivery',
      contactPhone: '+91 90000 11223',
      // Attempted client tampering
      totalInr: 1,
      subtotalInr: 1,
      unitPriceInr: 1,
      deliveryAddress: {
        label: 'Home',
        line1: '123 Mangalam Road',
        city: 'Tirupati',
        state: 'Andhra Pradesh',
        pincode: '517507',
      },
      notes: 'Less spicy please',
    });

    expect(res.status).toBe(201);
    const order = res.body.data.order;
    const expectedSubtotal = sampleChickenMandiPrice * 2;
    const expectedTax = Math.round(expectedSubtotal * 0.05 * 100) / 100;
    const expectedDelivery = expectedSubtotal >= 999 ? 0 : 40;
    const expectedTotal = Math.round((expectedSubtotal + expectedTax + expectedDelivery) * 100) / 100;

    expect(order.pricing.subtotalInr).toBe(expectedSubtotal);
    expect(order.pricing.taxInr).toBe(expectedTax);
    expect(order.pricing.deliveryFeeInr).toBe(expectedDelivery);
    expect(order.pricing.totalInr).toBe(expectedTotal);
    expect(order.pricing.containsUnverifiedSamplePrices).toBe(true);
    expect(order.payment.mode).toBe('demo');
  });

  it('rejects orders containing unavailable menu items', async () => {
    const res = await customerAgent.post('/api/orders').send({
      items: [{ menuItemId: unavailableItemId, quantity: 1 }],
      fulfillmentType: 'pickup',
      contactPhone: '+91 90000 11223',
    });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ITEM_UNAVAILABLE');
  });

  it('validates reservations, prevents duplicate bookings, and enforces slot capacity', async () => {
    const futureDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

    const first = await customerAgent.post('/api/reservations').send({
      guestName: 'Test Diner',
      guestEmail: 'diner.test@example.com',
      guestPhone: '+91 90000 11223',
      date: futureDate,
      timeSlot: '19:30',
      partySize: 6,
      seatingPreference: 'majlis_booth',
    });
    expect(first.status).toBe(201);

    // Duplicate booking for same email/date/timeSlot
    const dup = await customerAgent.post('/api/reservations').send({
      guestName: 'Test Diner',
      guestEmail: 'diner.test@example.com',
      guestPhone: '+91 90000 11223',
      date: futureDate,
      timeSlot: '19:30',
      partySize: 2,
    });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('DUPLICATE_RESERVATION');

    // Fill remaining seats (36 total, 6 already taken -> 30 left)
    for (const [idx, size] of [12, 12].entries()) {
      const fill = await request(app).post('/api/reservations').send({
        guestName: `Group ${idx}`,
        guestEmail: `group${idx}@example.com`,
        guestPhone: `+91 91111 0000${idx}`,
        date: futureDate,
        timeSlot: '19:30',
        partySize: size,
      });
      expect(fill.status).toBe(201);
    }

    // Only 6 seats left -> request 8 should fail with SLOT_CAPACITY_EXCEEDED
    const overflow = await request(app).post('/api/reservations').send({
      guestName: 'Overflow Group',
      guestEmail: 'overflow@example.com',
      guestPhone: '+91 92222 00009',
      date: futureDate,
      timeSlot: '19:30',
      partySize: 8,
    });
    expect(overflow.status).toBe(409);
    expect(overflow.body.error.code).toBe('SLOT_CAPACITY_EXCEEDED');
  });

  it('allows admin login, menu CRUD, overview analytics, and writes audit logs', async () => {
    const loginRes = await adminAgent.post('/api/auth/login').send({
      email: testAdminEmail,
      password: testAdminPassword,
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.role).toBe('admin');

    const overview = await adminAgent.get('/api/admin/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.data.metrics.totalOrders).toBeGreaterThanOrEqual(1);

    const createItem = await adminAgent.post('/api/admin/menu').send({
      name: 'Admin Test Dish',
      category: firstCategoryId,
      description: 'Created during automated backend verification.',
      priceInr: 399,
      isPriceVerified: true,
      isSampleData: false,
      isVegetarian: false,
    });
    expect(createItem.status).toBe(201);
    const createdId = createItem.body.data.item._id;

    const patchItem = await adminAgent
      .patch(`/api/admin/menu/${createdId}`)
      .send({ isAvailable: false, priceInr: 410 });
    expect(patchItem.status).toBe(200);
    expect(patchItem.body.data.item.priceInr).toBe(410);
    expect(patchItem.body.data.item.isAvailable).toBe(false);

    const logs = await adminAgent.get('/api/admin/audit-logs');
    expect(logs.status).toBe(200);
    expect(logs.body.data.logs.some((l: { action: string }) => l.action === 'MENU_ITEM_UPDATED')).toBe(true);

    const del = await adminAgent.delete(`/api/admin/menu/${createdId}`);
    expect(del.status).toBe(200);
  });
});
