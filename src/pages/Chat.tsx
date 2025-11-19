import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { imApi } from '../api';
import type { Message } from '../types';
import { Send, Paperclip, Mic, User } from 'lucide-react';

const Chat: React.FC = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await imApi.getMessages(conversationId!);
      setMessages((response as unknown) as Message[] || []);
    } catch (error) {
      console.error('加载消息失败:', error);
      // 使用模拟数据
      setMessages([
        {
          id: '1',
          conversation_id: conversationId!,
          sender_id: 'teacher_123',
          receiver_id: 'parent_456',
          content: '您好！我是张老师，很高兴为您提供数学辅导服务。',
          message_type: 'text',
          is_read: true,
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '2',
          conversation_id: conversationId!,
          sender_id: 'parent_456',
          receiver_id: 'teacher_123',
          content: '你好，张老师！我想了解一下高中数学的辅导情况。',
          message_type: 'text',
          is_read: true,
          created_at: new Date(Date.now() - 3000000).toISOString(),
        },
        {
          id: '3',
          conversation_id: conversationId!,
          sender_id: 'teacher_123',
          receiver_id: 'parent_456',
          content: '我主要教授高中数学，包括代数、几何、三角函数等内容。有8年的教学经验，熟悉高考考点。',
          message_type: 'text',
          is_read: true,
          created_at: new Date(Date.now() - 2400000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);
      await imApi.sendMessage({
        conversationId: conversationId!,
        senderId: 'parent_456', // 应该从用户信息获取
        receiverId: 'teacher_123',
        content: newMessage.trim(),
        messageType: 'text',
      });
      
      // 重新加载消息
      await loadMessages();
      setNewMessage('');
    } catch (error) {
      console.error('发送消息失败:', error);
      alert('发送消息失败，请重试');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* 聊天头部 */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">张老师</h3>
            <p className="text-sm text-gray-500">在线</p>
          </div>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`mb-4 flex ${
              message.sender_id === 'parent_456' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.sender_id === 'parent_456'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-900 border'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <p className={`text-xs mt-1 ${
                message.sender_id === 'parent_456' ? 'text-blue-100' : 'text-gray-500'
              }`}>
                {formatTime(message.created_at)}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 消息输入 */}
      <div className="bg-white border-t px-6 py-4">
        <div className="flex items-end space-x-3">
          <div className="flex space-x-2">
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <Paperclip className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <Mic className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="输入消息..."
              rows={1}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim() || sending}
            className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;