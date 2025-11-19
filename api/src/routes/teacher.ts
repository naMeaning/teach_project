import express from 'express';
import { z } from 'zod';
import multer from 'multer';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { mem, nextId } from '@/lib/memory';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const profileSchema = z.object({
  userId: z.string().uuid(),
  realName: z.string().min(2),
  education: z.string().optional(),
  experienceYears: z.number().int().nonnegative().default(0),
  subjects: z.array(z.string()).min(1),
  grades: z.array(z.string()).min(1),
  pricePerHour: z.number().positive(),
  bio: z.string().optional(),
});

router.post('/profile', async (req, res) => {
  const useDb = !!supabaseAdmin;
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const p = parsed.data;
  if (useDb) {
    const { data, error } = await supabaseAdmin
      .from('teacher_profiles')
      .upsert({
        user_id: p.userId,
        real_name: p.realName,
        education: p.education ?? null,
        experience_years: p.experienceYears,
        subjects: p.subjects,
        grades: p.grades,
        price_per_hour: p.pricePerHour,
        bio: p.bio ?? null,
        is_certified: false,
      })
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, profile: data });
  } else {
    const id = nextId('teacher');
    const record = {
      id,
      user_id: p.userId,
      real_name: p.realName,
      education: p.education ?? null,
      experience_years: p.experienceYears,
      subjects: p.subjects,
      grades: p.grades,
      price_per_hour: p.pricePerHour,
      bio: p.bio ?? null,
      is_certified: false,
    };
    mem.teacherProfiles.set(p.userId, record);
    return res.json({ success: true, profile: record });
  }
});

router.post('/credentials', upload.array('files', 5), async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'supabase_not_configured' });
  const schema = z.object({ userId: z.string().uuid() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const files = (req.files as Express.Multer.File[]) || [];
  if (!files.length) return res.status(400).json({ error: 'no_files' });
  return res.json({ success: true, count: files.length });
});

router.post('/submit-review', async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'supabase_not_configured' });
  const schema = z.object({ userId: z.string().uuid() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { data, error } = await supabaseAdmin
    .from('teacher_profiles')
    .update({ is_certified: false })
    .eq('user_id', parsed.data.userId)
    .select()
    .single();
  if (error) return res.status(500).json({ error: 'db_error' });
  return res.json({ success: true, profile: data });
});

router.get('/me', async (req, res) => {
  const useDb = !!supabase;
  const schema = z.object({ userId: z.string().uuid() });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  if (useDb) {
    const { data, error } = await supabase
      .from('teacher_profiles')
      .select('*')
      .eq('user_id', parsed.data.userId)
      .single();
    if (error) return res.status(404).json({ error: 'not_found' });
    return res.json({ success: true, profile: data });
  } else {
    const profile = mem.teacherProfiles.get(parsed.data.userId);
    if (!profile) return res.status(404).json({ error: 'not_found' });
    return res.json({ success: true, profile });
  }
});

export default router;