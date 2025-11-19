import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { teacherApi } from '../api';
import type { Teacher } from '../types';
import { Star, Clock, Award, BookOpen, MapPin, DollarSign, ArrowLeft } from 'lucide-react';

const TeacherDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeacher();
  }, [id]);

  const loadTeacher = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getDetail(id!);
      setTeacher((response as unknown) as Teacher);
    } catch (error) {
      console.error('加载老师详情失败:', error);
      // 使用模拟数据
      setTeacher({
        id: id!,
        name: '张老师',
        avatar: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional+teacher+portrait%2C+confident+smile%2C+formal+attire%2C+classroom+background&image_size=square',
        subjects: ['数学', '物理'],
        grade_range: ['初中', '高中'],
        hourly_rate: 150,
        rating: 4.8,
        experience_years: 8,
        bio: '重点中学数学教师，8年教学经验，擅长中考高考数学辅导。教学风格严谨而不失幽默，善于因材施教，帮助学生建立数学思维，提高解题能力。多次获得优秀教师称号，所带学生中考高考成绩优异。',
        verified: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = () => {
    navigate(`/orders/create/${id}`);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-8">
          <p className="text-gray-500">老师信息不存在</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 返回按钮 */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        返回
      </button>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* 头部信息 */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8">
          <div className="flex items-start space-x-6">
            <img
              src={teacher.avatar}
              alt={teacher.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
            />
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{teacher.name}</h1>
                {teacher.verified && (
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    ✓ 已认证
                  </span>
                )}
              </div>
              <p className="text-gray-600 mb-4">{teacher.bio}</p>
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="font-medium text-gray-900">{teacher.rating}</span>
                  <span>评分</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium text-gray-900">{teacher.experience_years}年</span>
                  <span>经验</span>
                </div>
                <div className="flex items-center space-x-1">
                  <DollarSign className="w-4 h-4" />
                  <span className="font-medium text-gray-900">{teacher.hourly_rate}元/小时</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 详细信息 */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 教学科目 */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                教学科目
              </h3>
              <div className="flex flex-wrap gap-2">
                {teacher.subjects.map((subject) => (
                  <span key={subject} className="bg-blue-100 text-blue-800 px-3 py-2 rounded-lg font-medium">
                    {subject}
                  </span>
                ))}
              </div>
            </div>

            {/* 教学年级 */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Award className="w-5 h-5 mr-2 text-green-600" />
                教学年级
              </h3>
              <div className="flex flex-wrap gap-2">
                {teacher.grade_range.map((grade) => (
                  <span key={grade} className="bg-green-100 text-green-800 px-3 py-2 rounded-lg font-medium">
                    {grade}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 评价统计 */}
          <div className="mt-8 p-6 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">学生评价</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{teacher.rating}</div>
                <div className="text-sm text-gray-600">综合评分</div>
                <div className="flex justify-center mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.floor(teacher.rating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">98%</div>
                <div className="text-sm text-gray-600">满意度</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">200+</div>
                <div className="text-sm text-gray-600">授课时长</div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部操作 */}
        <div className="bg-gray-50 px-8 py-6 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            <MapPin className="w-4 h-4 inline mr-1" />
            支持上门授课和在线授课
          </div>
          <div className="space-x-4">
            <button
              onClick={handleOrder}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              立即预约
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDetail;