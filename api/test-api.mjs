// 后端接口快速验证脚本（Node.js）
// 保存为 test-api.mjs，运行：node test-api.mjs

const API = 'http://localhost:3000';

async function post(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function get(path) {
  const res = await fetch(API + path);
  return res.json();
}

(async () => {
  console.log('1. 发送验证码');
  const otp = await post('/api/auth/send-otp', { phone: '13800000000' });
  console.log(otp);

  console.log('2. 注册');
  const reg = await post('/api/auth/register', {
    phone: '13800000000',
    password: 'Passw0rd!',
    userType: 'teacher',
    verificationCode: otp.debugCode,
  });
  console.log(reg);
  if (!reg.success) {
    console.log('❌ 注册失败，跳过后续步骤');
    return;
  }

  console.log('3. 创建老师档案');
  const profile = await post('/api/teacher/profile', {
    userId: reg.userId,
    realName: '张老师',
    subjects: ['数学'],
    grades: ['六年级'],
    pricePerHour: 120,
  });
  console.log(profile);
  if (!profile.success) {
    console.log('❌ 创建档案失败，跳过后续步骤');
    return;
  }

  console.log('4. 老师列表');
  const list = await get('/api/teachers?subject=数学');
  console.log(list);

  console.log('5. 下单');
  const order = await post('/api/orders', {
    parentId: reg.userId,
    teacherId: profile.profile.id,
    studentId: reg.userId,
    subject: '数学',
    grade: '六年级',
    totalHours: 1,
    totalAmount: 120,
    schedule: [{ start: '2023-11-15T19:00:00Z', end: '2023-11-15T20:00:00Z' }],
  });
  console.log(order);
  if (!order.success) {
    console.log('❌ 下单失败，跳过支付');
    return;
  }

  console.log('6. 支付');
  const pay = await post('/api/orders/pay', {
    orderId: order.order.id,
    paymentMethod: 'wechat',
    amount: 120,
  });
  console.log(pay);

  console.log('7. 老师标记完成');
  const done = await post(`/api/order-flow/${order.order.id}/done`, {});
  console.log(done);

  console.log('8. 家长确认 & 打款');
  const ack = await post(`/api/order-flow/${order.order.id}/ack`, {});
  console.log(ack);

  console.log('9. 评价');
  const review = await post(`/api/order-flow/${order.order.id}/review`, {
    reviewerId: reg.userId,
    teacherId: profile.profile.id,
    rating: 5,
    content: '很棒的老师！',
    tags: ['耐心', '专业'],
  });
  console.log(review);

  console.log('10. 创建会话');
  const conv = await post('/api/im/conversations', {
    orderId: order.order.id,
    teacherId: profile.profile.id,
    parentId: reg.userId,
  });
  console.log(conv);

  console.log('11. 发送消息');
  const msg = await post('/api/im/messages', {
    conversationId: conv.conversation.id,
    senderId: reg.userId,
    receiverId: profile.profile.id,
    content: '老师好，今晚的课程准备开始了～',
    messageType: 'text',
  });
  console.log(msg);

  console.log('12. 获取消息列表');
  const msgs = await get(`/api/im/conversations/${conv.conversation.id}/messages`);
  console.log(msgs);

  console.log('✅ 验证完成');
})();