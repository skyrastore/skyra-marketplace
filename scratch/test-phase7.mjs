import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const envFile = readFileSync('.env.local', 'utf8');
const env = Object.fromEntries(envFile.split('\n').filter(l => l.includes('=') && !l.startsWith('#')).map(l => {
  const [k, ...v] = l.split('=');
  return [k.trim(), v.join('=').trim().replace(/^["']|["']$/g, '')];
}));

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const anon = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });

const email = 'phase7-test@skyra.id';
const password = 'TestPass123!';
const { data: users } = await admin.auth.admin.listUsers();
const existing = users?.users?.find(u => u.email === email);
if (existing) await admin.auth.admin.deleteUser(existing.id);
const { data: created } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: 'Phase7 Test' } });
console.log('USER_ID:', created.user.id);

const { data: sess } = await anon.auth.signInWithPassword({ email, password });
const token = sess.session.access_token;

const gameSlug = 'mobile-mobile-legends-bang-bang-id';
const { data: game } = await admin.from('games').select('id').eq('slug', gameSlug).maybeSingle();
const { data: pkg } = await admin.from('products').select('id, name, price_idr')
  .eq('game_id', game.id).order('price_idr', { ascending: true }).limit(1).maybeSingle();
console.log('PACKAGE:', pkg.name, 'base Rp', pkg.price_idr);

const createOrder = async ({ authed, dokuChannel, paymentMethod = 'doku', label }) => {
  const headers = { 'Content-Type': 'application/json' };
  if (authed) headers.Authorization = `Bearer ${token}`;
  const res = await fetch('https://skyra.id/api/orders/create', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      gameSlug, productId: pkg.id, qty: 1, phone: '81234567890',
      customData: { user_id: '12345678', server_id: '1234' },
      paymentMethod, dokuChannel,
    }),
  });
  const data = await res.json();
  console.log(`[${label}] status=${res.status} ${JSON.stringify(data)}`);
  return data;
};

console.log('\n── Game: DOKU QRIS as dummy auth ──');
await createOrder({ authed: true, dokuChannel: 'QRIS', label: 'auth-qris' });

console.log('\n── Game: DOKU VA BCA on Rp 1.650 (should 400 min) ──');
await createOrder({ authed: true, dokuChannel: 'VIRTUAL_ACCOUNT_BCA', label: 'auth-va-under-min' });

console.log('\n── Game: DOKU no channel (should 400) ──');
await createOrder({ authed: true, label: 'auth-no-channel' });

console.log('\n── Game: DOKU QRIS as GUEST ──');
await createOrder({ authed: false, dokuChannel: 'QRIS', label: 'guest-qris' });

console.log('\n── Game: DOKU VA BNI as GUEST (should 400 min) ──');
await createOrder({ authed: false, dokuChannel: 'VIRTUAL_ACCOUNT_BNI', label: 'guest-va-under-min' });

console.log('\n── Wallet: DOKU QRIS Rp 25.000 as dummy auth ──');
const wRes1 = await fetch('https://skyra.id/api/wallet/topup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ amount: 25000, paymentMethod: 'doku', dokuChannel: 'QRIS' }),
});
console.log(`[wallet-qris-25k] status=${wRes1.status} ${JSON.stringify(await wRes1.json())}`);

console.log('\n── Wallet: DOKU VA BCA Rp 10.000 (should 400 min) ──');
const wRes2 = await fetch('https://skyra.id/api/wallet/topup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ amount: 10000, paymentMethod: 'doku', dokuChannel: 'VIRTUAL_ACCOUNT_BCA' }),
});
console.log(`[wallet-va-10k-min] status=${wRes2.status} ${JSON.stringify(await wRes2.json())}`);

console.log('\n── Wallet: DOKU VA BCA Rp 50.000 (OK) ──');
const wRes3 = await fetch('https://skyra.id/api/wallet/topup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ amount: 50000, paymentMethod: 'doku', dokuChannel: 'VIRTUAL_ACCOUNT_BCA' }),
});
console.log(`[wallet-va-50k] status=${wRes3.status} ${JSON.stringify(await wRes3.json())}`);

console.log('\nDONE');
