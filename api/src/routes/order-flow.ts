import express from 'express';
import { z } from 'zod';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { mem } from '@/lib/memory';

const router = express.Router();

// 老师标记完成
router.post('/:id/done', async (req, res) => {
  const schema = z.object({ id: z.string().uuid() });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { id } = parsed.data;
  const useDb = !!supabaseAdmin;
  if (useDb) {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, order: data });
  } else {
    const order = mem.orders.get(id);
    if (!order) return res.status(404).json({ error: 'not_found' });
    order.status = 'completed';
    order.completed_at = new Date().toISOString();
    return res.json({ success: true, order });
  }
});

// 家长确认（24h 未确认自动完成由定时任务处理）
router.post('/:id/ack', async (req, res) => {
  const schema = z.object({ id: z.string().uuid() });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { id } = parsed.data;
  const useDb = !!supabaseAdmin;
  if (useDb) {
    const { data: order } = await supabaseAdmin.from('orders').select('id, status').eq('id', id).single();
    if (!order) return res.status(404).json({ error: 'not_found' });
    if (order.status !== 'completed') return res.status(400).json({ error: 'order_not_completed' });
    // 触发打款：将 escrow 置 false，status 置 released
    const { data: payment } = await supabaseAdmin
      .from('payments')
      .update({ status: 'released', released_at: new Date().toISOString() })
      .eq('order_id', id)
      .select()
      .single();
    if (!payment) return res.status(500).json({ error: 'payment_not_found' });
    return res.json({ success: true, payment });
  } else {
    const order = mem.orders.get(id);
    if (!order) return res.status(404).json({ error: 'not_found' });
    if (order.status !== 'completed') return res.status(400).json({ error: 'order_not_completed' });
    const payment = Array.from(mem.payments.values()).find((p: any) => p.order_id === id);
    if (!payment) return res.status(500).json({ error: 'payment_not_found' });
    payment.status = 'released';
    payment.released_at = new Date().toISOString();
    return res.json({ success: true, payment });
  }
});

// 提交评价
router.post('/:id/review', async (req, res) => {
  const paramsSchema = z.object({ id: z.string().uuid() });
  const bodySchema = z.object({
    reviewerId: z.string().uuid(),
    teacherId: z.string().uuid(),
    rating: z.number().int().min(1).max(5),
    content: z.string().optional(),
    tags: z.array(z.string()).optional(),
  });
  const p = paramsSchema.safeParse(req.params);
  const b = bodySchema.safeParse(req.body);
  if (!p.success || !b.success) return res.status(400).json({ error: 'invalid_params' });
  const { id: orderId } = p.data;
  const { reviewerId, teacherId, rating, content, tags } = b.data;
  const useDb = !!supabaseAdmin;
  if (useDb) {
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .insert({ order_id: orderId, reviewer_id: reviewerId, teacher_id: teacherId, rating, content: content ?? null, tags: tags ?? null })
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, review: data });
  } else {
    const review = { id: `review_${Date.now()}`, order_id: orderId, reviewer_id: reviewerId, teacher_id: teacherId, rating, content, tags, created_at: new Date().toISOString() };
    mem.reviews.set(review.id, review);
    return res.json({ success: true, review });
  }
});

// 退款（运营台冻结后调用）
router.post('/:id/refund', async (req, res) => {
  const schema = z.object({ id: z.string().uuid(), reason: z.string() });
  const parsed = schema.safeParse({ ...req.params, ...req.body });
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { id, reason } = parsed.data;
  const useDb = !!supabaseAdmin;
  if (useDb) {
    const { data: payment } = await supabaseAdmin.from('payments').select('id, status').eq('order_id', id).single();
    if (!payment) return res.status(404).json({ error: 'payment_not_found' });
    if (payment.status !== 'pending') return res.status(400).json({ error: 'payment_not_pending' });
    const { data } = await supabaseAdmin
      .from('payments')
      .update({ status: 'refunded', metadata: { refundReason: reason } })
      .eq('id', payment.id)
      .select()
      .single();
    return res.json({ success: true, payment: data });
  } else {
    const payment = Array.from(mem.payments.values()).find((p: any) => p.order_id === id);
    if (!payment) return res.status(404).json({ error: 'payment_not_found' });
    if (payment.status !== 'pending') return res.status(400).json({ error: 'payment_not_pending' });
    payment.status = 'refunded';
    payment.metadata = { refundReason: reason };
    return res.json({ success: true, payment });
  }
});

export default router;