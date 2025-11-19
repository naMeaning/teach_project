import express from 'express';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { mem } from '@/lib/memory';

const router = express.Router();

router.get('/', async (req, res) => {
  const useDb = !!supabase;
  const schema = z.object({
    subject: z.string().optional(),
    grade: z.string().optional(),
    priceMin: z.coerce.number().optional(),
    priceMax: z.coerce.number().optional(),
    page: z.coerce.number().default(1),
    limit: z.coerce.number().default(10),
  });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { subject, grade, priceMin, priceMax, page, limit } = parsed.data;
  if (useDb) {
    let query = supabase.from('teacher_profiles').select('*');
    if (subject) query = query.contains('subjects', [subject]);
    if (grade) query = query.contains('grades', [grade]);
    if (priceMin) query = query.gte('price_per_hour', priceMin);
    if (priceMax) query = query.lte('price_per_hour', priceMax);
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);
    const { data, error } = await query;
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, list: data });
  } else {
    // 内存演示：简单过滤后返回
    const all = Array.from(mem.teacherProfiles.values());
    let filtered = all;
    if (subject) filtered = filtered.filter((t: any) => t.subjects.includes(subject));
    if (grade) filtered = filtered.filter((t: any) => t.grades.includes(grade));
    if (priceMin) filtered = filtered.filter((t: any) => t.price_per_hour >= priceMin);
    if (priceMax) filtered = filtered.filter((t: any) => t.price_per_hour <= priceMax);
    const from = (page - 1) * limit;
    const list = filtered.slice(from, from + limit);
    return res.json({ success: true, list });
  }
});

export default router;