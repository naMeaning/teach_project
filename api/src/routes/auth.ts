import express from 'express';
import { z } from 'zod';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { hashPassword, comparePassword, signJwt } from '@/lib/auth';
import { sendOtp, verifyOtp, clearOtp } from '@/services/otp';
import { mem, nextId } from '@/lib/memory';

const router = express.Router();

const registerSchema = z.object({
  phone: z.string().min(6),
  password: z.string().min(6),
  userType: z.enum(['parent', 'teacher']),
});

const loginSchema = z.object({
  phone: z.string().min(6),
  password: z.string().min(6),
});

router.post('/send-otp', async (req, res) => {
  const schema = z.object({ phone: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { phone } = parsed.data;
  const result = sendOtp(phone);
  return res.json({ success: true, debugCode: process.env.NODE_ENV !== 'production' ? result.code : undefined });
});

router.post('/register', async (req, res) => {
  // 优先使用 Supabase，未配置则走内存演示
  const useDb = supabase && supabaseAdmin;
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { phone, password, userType } = parsed.data;
  // Skip OTP verification for now
  if (useDb) {
    const { data: existing, error: findErr } = await supabase
      .from('users')
      .select('id, phone')
      .eq('phone', phone)
      .maybeSingle();
    if (findErr) return res.status(500).json({ error: 'db_error' });
    if (existing) return res.status(409).json({ error: 'user_exists' });
    const { data: created, error } = await supabaseAdmin
      .from('users')
      .insert({ phone, password_hash: hashPassword(password), user_type: userType, is_verified: true })
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    const token = signJwt({ uid: created.id, type: userType });
    return res.json({ success: true, userId: created.id, token });
  } else {
    // 内存演示模式
    if (mem.users.has(phone)) return res.status(409).json({ error: 'user_exists' });
    const id = nextId('user');
    mem.users.set(phone, { id, phone, password_hash: hashPassword(password), user_type: userType, is_verified: true });
    const token = signJwt({ uid: id, type: userType });
    return res.json({ success: true, userId: id, token });
  }
});

router.post('/login', async (req, res) => {
  const useDb = !!supabase;
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { phone, password } = parsed.data;
  if (useDb) {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, phone, password_hash, user_type')
      .eq('phone', phone)
      .single();
    if (error) return res.status(404).json({ error: 'not_found' });
    const ok = comparePassword(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid_credentials' });
    const token = signJwt({ uid: user.id, type: user.user_type });
    return res.json({ success: true, userId: user.id, token });
  } else {
    const user = mem.users.get(phone);
    if (!user) return res.status(404).json({ error: 'not_found' });
    const ok = comparePassword(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid_credentials' });
    const token = signJwt({ uid: user.id, type: user.user_type });
    return res.json({ success: true, userId: user.id, token });
  }
});

router.post('/bind-biometrics', async (req, res) => {
  const schema = z.object({ token: z.string(), deviceFingerprint: z.string() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  return res.json({ success: true });
});

export default router;