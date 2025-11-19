import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderApi } from '../api';
import type { CreateOrderResponse } from '../types';
import { Clock, MapPin, DollarSign, User, BookOpen } from 'lucide-react';

const OrderCreate: React.FC = () => {
  const { teacherId } = useParams<{ teacherId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    grade: '',
    address: '',
    schedule: '',
    totalHours: 1,
    hourlyRate: 150,
  });

  const subjects = ['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
  const grades = ['小学', '初中', '高中', '大学'];
  const schedules = ['周一 14:00-16:00', '周二 16:00-18:00', '周三 14:00-16:00', '周四 16:00-18:00', '周五 14:00-16:00', '周六 09:00-11:00', '周日 09:00-11:00'];

  const totalAmount = formData.hourlyRate * formData.totalHours;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = ((await orderApi.create({
        ...formData,
        teacherId: teacherId!,
        totalHours: Number(formData.totalHours),
        hourlyRate: Number(formData.hourlyRate),
      })) as unknown) as CreateOrderResponse;
      
      // 跳转到支付页面或订单详情
      navigate(`/orders/${response.order.id}`);
    } catch (error) {
      console.error('创建订单失败:', error);
      alert('创建订单失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">创建订单</h1>
          <p className="text-gray-600 mt-1">请填写详细的辅导需求信息</p>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
          {/* 基本信息 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <BookOpen className="w-4 h-4 inline mr-1" />
                辅导科目
              </label>
              <select
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择科目</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                学生年级
              </label>
              <select
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择年级</option>
                {grades.map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 授课地址 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              授课地址
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="请输入详细地址，如：北京市朝阳区xxx小区"
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">支持上门授课或在线授课</p>
          </div>

          {/* 时间安排 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-1" />
              期望时间
            </label>
            <select
              value={formData.schedule}
              onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">请选择时间段</option>
              {schedules.map((schedule) => (
                <option key={schedule} value={schedule}>{schedule}</option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">具体上课时间可与老师协商确定</p>
          </div>

          {/* 课时和价格 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                课时数量
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.totalHours}
                onChange={(e) => setFormData({ ...formData, totalHours: parseInt(e.target.value) || 1 })}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="w-4 h-4 inline mr-1" />
                课时费 (元/小时)
              </label>
              <input
                type="number"
                min="50"
                max="1000"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({ ...formData, hourlyRate: parseInt(e.target.value) || 150 })}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                总费用
              </label>
              <div className="text-2xl font-bold text-blue-600">
                ¥{totalAmount}
              </div>
            </div>
          </div>

          {/* 支付说明 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">支付说明</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• 费用将托管在平台，课程完成后再结算给老师</li>
              <li>• 支持随时退款，未上课时的费用全额退还</li>
              <li>• 第一节课可作为试听课，不满意可全额退款</li>
              <li>• 平台收取5%服务费，用于保障交易安全</li>
            </ul>
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '创建中...' : '创建订单'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderCreate;