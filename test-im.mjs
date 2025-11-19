// 测试IM消息系统
const BASE_URL = 'http://localhost:3000';

async function test() {
  console.log('🚀 测试IM消息系统...');
  
  try {
    // 1. 创建会话
    console.log('📱 创建会话...');
    const convResponse = await fetch(`${BASE_URL}/api/im/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: '550e8400-e29b-41d4-a716-446655440000',
        teacherId: '660e8400-e29b-41d4-a716-446655440001',
        parentId: '770e8400-e29b-41d4-a716-446655440002'
      })
    });
    
    if (!convResponse.ok) {
      const error = await convResponse.json();
      console.log('❌ 创建会话失败:', error);
      return;
    }
    
    const convData = await convResponse.json();
    console.log('✅ 创建会话成功:', convData);
    const conversationId = convData.conversation.id;
    
    // 2. 发送消息
    console.log('💬 发送消息...');
    const msgResponse = await fetch(`${BASE_URL}/api/im/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId,
        senderId: '770e8400-e29b-41d4-a716-446655440002',
        content: '你好，老师！我想了解一下数学辅导的情况。',
        msgType: 'text'
      })
    });
    
    const msgData = await msgResponse.json();
    console.log('✅ 发送消息成功:', msgData);
    
    // 3. 获取消息列表
    console.log('📋 获取消息列表...');
    const listResponse = await fetch(`${BASE_URL}/api/im/conversations/${conversationId}/messages`);
    const listData = await listResponse.json();
    console.log('✅ 获取消息列表成功:', listData);
    
    // 4. 导出消息
    console.log('📤 导出消息...');
    const exportResponse = await fetch(`${BASE_URL}/api/im/conversations/${conversationId}/export`, {
      method: 'POST'
    });
    const exportData = await exportResponse.json();
    console.log('✅ 导出消息成功:', exportData);
    
    console.log('🎉 IM消息系统测试完成！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
  }
}

test();