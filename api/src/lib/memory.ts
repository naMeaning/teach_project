// 内存数据模拟，用于无数据库演示
export const mem = {
  users: new Map<string, any>(),
  teacherProfiles: new Map<string, any>(),
  orders: new Map<string, any>(),
  payments: new Map<string, any>(),
  conversations: new Map<string, any>(),
  messages: new Map<string, any>(),
  reviews: new Map<string, any>(),
};

let uid = 1;
let tid = 1;
let oid = 1;
let pid = 1;

export const nextId = (type: 'user' | 'teacher' | 'order' | 'payment') => {
  if (type === 'user') return `user_${uid++}`;
  if (type === 'teacher') return `teacher_${tid++}`;
  if (type === 'order') return `order_${oid++}`;
  if (type === 'payment') return `payment_${pid++}`;
  return `id_${Date.now()}`;
};