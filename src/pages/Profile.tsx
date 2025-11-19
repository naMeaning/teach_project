import React from 'react';
import { User, Phone, Award, BookOpen, DollarSign, Star } from 'lucide-react';
import { useStore } from '../store';

const Profile: React.FC = () => {
  const { user } = useStore();

  const stats = [
    { label: '授课时长', value: '120小时', icon: BookOpen },
    { label: '学生评价', value: '4.9分', icon: Star },
    { label: '课时费', value: '¥150/时', icon: DollarSign },
    { label: '认证状态', value: '已认证', icon: Award },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* 头部信息 */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user?.phone}</h1>
              <p className="text-gray-600 mt-1">
                {user?.userType === 'teacher' ? '认证教师' : '家长用户'}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium">
                  账户正常
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 统计信息 */}
        <div className="p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">账户概览</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-gray-50 rounded-lg p-6 text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 功能列表 */}
        <div className="px-8 pb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">功能设置</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-600" />
                <span className="text-gray-900">个人信息</span>
              </div>
              <span className="text-gray-400">→</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gray-600" />
                <span className="text-gray-900">手机号设置</span>
              </div>
              <span className="text-gray-400">→</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
              <div className="flex items-center space-x-3">
                <BookOpen className="w-5 h-5 text-gray-600" />
                <span className="text-gray-900">教学设置</span>
              </div>
              <span className="text-gray-400">→</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
              <div className="flex items-center space-x-3">
                <DollarSign className="w-5 h-5 text-gray-600" />
                <span className="text-gray-900">支付设置</span>
              </div>
              <span className="text-gray-400">→</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;