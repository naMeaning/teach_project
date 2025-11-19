import express from 'express';
import { z } from 'zod';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { mem } from '@/lib/memory';

// 检查数据库连接
async function checkDbConnection(): Promise<boolean> {
  if (!supabaseAdmin) return false;
  try {
    const { data, error } = await supabaseAdmin.from('conversations').select('id').limit(1);
    return !error;
  } catch {
    return false;
  }
}

const router = express.Router();

// 创建会话（按 order_id 唯一）
router.post('/conversations', async (req, res) => {
  const schema = z.object({ orderId: z.string().uuid(), teacherId: z.string().uuid(), parentId: z.string().uuid() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { orderId, teacherId, parentId } = parsed.data;
  const useDb = !!supabaseAdmin && await checkDbConnection();
  if (useDb) {
    const { data, error } = await supabaseAdmin
      .from('conversations')
      .insert({ order_id: orderId, teacher_id: teacherId, parent_id: parentId })
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, conversation: data });
  } else {
    const conv = { id: `conv_${Date.now()}`, order_id: orderId, teacher_id: teacherId, parent_id: parentId, created_at: new Date().toISOString() };
    mem.conversations.set(conv.id, conv);
    return res.json({ success: true, conversation: conv });
  }
});

// 发送消息（≤60s 语音）
router.post('/messages', async (req, res) => {
  const schema = z.object({
    conversationId: z.string().uuid(),
    senderId: z.string().uuid(),
    receiverId: z.string().uuid(),
    content: z.string(),
    messageType: z.enum(['text', 'voice', 'image', 'file']).default('text'),
    fileUrl: z.string().optional(),
    duration: z.number().int().max(60).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { conversationId, senderId, receiverId, content, messageType, fileUrl, duration } = parsed.data;
  const useDb = !!supabaseAdmin && await checkDbConnection();
  if (useDb) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        receiver_id: receiverId,
        content,
        message_type: messageType,
        file_url: fileUrl ?? null,
        duration: duration ?? null,
        is_read: false,
      })
      .select()
      .single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, message: data });
  } else {
    const msg = {
      id: `msg_${Date.now()}`,
      conversation_id: conversationId,
      sender_id: senderId,
      receiver_id: receiverId,
      content,
      message_type: messageType,
      file_url: fileUrl ?? null,
      duration: duration ?? null,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    mem.messages.set(msg.id, msg);
    return res.json({ success: true, message: msg });
  }
});

// 获取会话消息（7 日缓存）
router.get('/conversations/:id/messages', async (req, res) => {
  const schema = z.object({ id: z.string().uuid() });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { id } = parsed.data;
  const useDb = !!supabase && await checkDbConnection();
  if (useDb) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', id)
      .order('created_at', { ascending: true });
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, messages: data });
  } else {
    const list = Array.from(mem.messages.values()).filter((m: any) => m.conversation_id === id);
    return res.json({ success: true, messages: list.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) });
  }
});

// 标记已读
router.patch('/messages/:id/read', async (req, res) => {
  const schema = z.object({ id: z.string().uuid() });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { id } = parsed.data;
  const useDb = !!supabaseAdmin;
  if (useDb) {
    const { data, error } = await supabaseAdmin.from('messages').update({ is_read: true }).eq('id', id).select().single();
    if (error) return res.status(500).json({ error: 'db_error' });
    return res.json({ success: true, message: data });
  } else {
    const msg = mem.messages.get(id);
    if (!msg) return res.status(404).json({ error: 'not_found' });
    msg.is_read = true;
    return res.json({ success: true, message: msg });
  }
});

// 导出消息（生成 OSS 临时 URL，演示返回 JSON）
router.post('/conversations/:id/export', async (req, res) => {
  const schema = z.object({ id: z.string().uuid() });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_params' });
  const { id } = parsed.data;
  const useDb = !!supabase && await checkDbConnection();
  let messages: any[] = [];
  if (useDb) {
    const { data, error } = await supabase.from('messages').select('*').eq('conversation_id', id).order('created_at', { ascending: true });
    if (error) return res.status(500).json({ error: 'db_error' });
    messages = data;
  } else {
    messages = Array.from(mem.messages.values()).filter((m: any) => m.conversation_id === id);
  }
  // 演示：直接返回 JSON，生产环境可上传 OSS 后返回临时 URL
  return res.json({ success: true, url: null, json: messages });
});

export default router;