import express from 'express';
import { z } from 'zod';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { mem, nextId } from '@/lib/memory';

const router = express.Router();

const createSchema = z.object({
  parentId: z.string().uuid(),
  teacherId: z.string().uuid(),
  studentId: z.string().uuid(),
  subject: z.string(),
  grade: z.string(),
  lessonType: z.enum(['single', 'package3', 'package5']).default('single'),
  totalHours: z.number().int().positive(),
  totalAmount: z.number().positive(),
  schedule: z.array(z.object({ start: z.string(), end: z.string() })),
});

router.post('/', async (req, res) => {
  const useDb = !!supabaseAdmin;
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const p = parsed.data;
  if (useDb) {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert({
        parent_id: p.parentId,
        teacher_id: p.teacherId,
        student_id: p.studentId,
        subject: p.subject,
        grade: p.grade,
        lesson_type: p.lessonType,
        total_hours: p.totalHours,
        total_amount: p.totalAmount,
        status: 'pending',
        schedule: p.schedule,
      })
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, order: data });
  } else {
    const id = nextId('order');
    const record = {
      id,
      parent_id: p.parentId,
      teacher_id: p.teacherId,
      student_id: p.studentId,
      subject: p.subject,
      grade: p.grade,
      lesson_type: p.lessonType,
      total_hours: p.totalHours,
      total_amount: p.totalAmount,
      status: 'pending',
      schedule: p.schedule,
      created_at: new Date().toISOString(),
    };
    mem.orders.set(id, record);
    return res.json({ success: true, order: record });
  }
});

const paySchema = z.object({
  orderId: z.string().uuid(),
  paymentMethod: z.enum(['wechat', 'alipay']),
  amount: z.number().positive(),
});

router.post('/pay', async (req, res) => {
  const useDb = !!supabaseAdmin;
  const parsed = paySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const p = parsed.data;
  if (useDb) {
    const { data, error } = await supabaseAdmin
      .from('payments')
      .insert({ order_id: p.orderId, payment_method: p.paymentMethod, amount: p.amount, status: 'pending', escrow: true })
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, payment: data });
  } else {
    const id = nextId('payment');
    const record = {
      id,
      order_id: p.orderId,
      payment_method: p.paymentMethod,
      amount: p.amount,
      status: 'pending',
      escrow: true,
      created_at: new Date().toISOString(),
    };
    mem.payments.set(id, record);
    return res.json({ success: true, payment: record });
  }
});

export default router;