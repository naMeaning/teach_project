import React, { useState } from 'react';
import { BookOpen, FileText, Download, Upload, Plus, Calendar } from 'lucide-react';

const LessonCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'materials' | 'tests' | 'schedule'>('materials');

  const materials = [
    {
      id: '1',
      title: '高中数学函数专题',
      subject: '数学',
      grade: '高中',
      type: 'ppt',
      size: '2.5MB',
      uploadTime: '2024-01-15',
    },
    {
      id: '2',
      title: '初中英语语法大全',
      subject: '英语',
      grade: '初中',
      type: 'pdf',
      size: '5.8MB',
      uploadTime: '2024-01-14',
    },
    {
      id: '3',
      title: '物理力学实验指导',
      subject: '物理',
      grade: '高中',
      type: 'doc',
      size: '1.2MB',
      uploadTime: '2024-01-13',
    },
  ];

  const tests = [
    {
      id: '1',
      title: '2024年高考数学模拟试卷',
      subject: '数学',
      grade: '高中',
      questions: 25,
      duration: 120,
      difficulty: '中等',
      createdTime: '2024-01-15',
    },
    {
      id: '2',
      title: '初中英语期中测试卷',
      subject: '英语',
      grade: '初中',
      questions: 30,
      duration: 90,
      difficulty: '简单',
      createdTime: '2024-01-14',
    },
  ];

  const schedules = [
    {
      id: '1',
      date: '2024-01-20',
      time: '14:00-16:00',
      subject: '数学',
      student: '小明',
      topic: '函数与方程',
      status: 'confirmed',
    },
    {
      id: '2',
      date: '2024-01-21',
      time: '16:00-18:00',
      subject: '英语',
      student: '小红',
      topic: '语法专项训练',
      status: 'pending',
    },
  ];

  const handleUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.ppt,.pptx';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        alert(`已选择文件: ${file.name}`);
      }
    };
    input.click();
  };

  const handleCreateTest = () => {
    alert('创建试卷功能开发中...');
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'ppt':
      case 'pptx':
        return '📊';
      default:
        return '📎';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '简单':
        return 'text-green-600 bg-green-100';
      case '中等':
        return 'text-yellow-600 bg-yellow-100';
      case '困难':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">备课中心</h1>
        <p className="text-gray-600">管理教学资源、创建试卷、安排课程</p>
      </div>

      {/* 标签页导航 */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('materials')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'materials'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <BookOpen className="w-4 h-4 inline mr-2" />
            教学资料
          </button>
          <button
            onClick={() => setActiveTab('tests')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'tests'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FileText className="w-4 h-4 inline mr-2" />
            试卷管理
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'schedule'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            课程安排
          </button>
        </nav>
      </div>

      {/* 教学资料 */}
      {activeTab === 'materials' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">教学资料库</h2>
            <button
              onClick={handleUpload}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center"
            >
              <Upload className="w-4 h-4 mr-2" />
              上传资料
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {materials.map((material) => (
              <div key={material.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start space-x-4">
                  <div className="text-2xl">{getFileIcon(material.type)}</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">{material.title}</h3>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p>科目: {material.subject}</p>
                      <p>年级: {material.grade}</p>
                      <p>大小: {material.size}</p>
                      <p>上传: {material.uploadTime}</p>
                    </div>
                    <button className="mt-3 text-blue-600 hover:text-blue-800 text-sm flex items-center">
                      <Download className="w-4 h-4 mr-1" />
                      下载
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 试卷管理 */}
      {activeTab === 'tests' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">试卷库</h2>
            <button
              onClick={handleCreateTest}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              创建试卷
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tests.map((test) => (
              <div key={test.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-gray-900 mb-3">{test.title}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                  <div>科目: {test.subject}</div>
                  <div>年级: {test.grade}</div>
                  <div>题数: {test.questions}</div>
                  <div>时长: {test.duration}分钟</div>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(test.difficulty)}`}>
                    {test.difficulty}
                  </span>
                  <div className="space-x-2">
                    <button className="text-blue-600 hover:text-blue-800 text-sm">
                      预览
                    </button>
                    <button className="text-green-600 hover:text-green-800 text-sm flex items-center">
                      <Download className="w-4 h-4 mr-1" />
                      下载
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2">创建: {test.createdTime}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 课程安排 */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">课程安排</h2>
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              添加课程
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">近期课程</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {schedules.map((schedule) => (
                <div key={schedule.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{schedule.topic}</h4>
                        <p className="text-sm text-gray-600">
                          {schedule.date} {schedule.time} · {schedule.student}
                        </p>
                        <p className="text-sm text-gray-500">
                          {schedule.subject} · {schedule.status === 'confirmed' ? '已确认' : '待确认'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(schedule.status)}`}>
                        {schedule.status === 'confirmed' ? '已确认' : '待确认'}
                      </span>
                      <button className="text-blue-600 hover:text-blue-800 text-sm">
                        查看详情
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonCenter;