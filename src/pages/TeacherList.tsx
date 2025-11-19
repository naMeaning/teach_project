import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teacherApi } from '../api';
import type { Teacher } from '../types';
import { Star, Search, Filter, DollarSign } from 'lucide-react';

const TeacherList: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    subject: '',
    grade: '',
    minRate: '',
    maxRate: '',
    address: '',
  });

  const subjects = ['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
  const grades = ['小学', '初中', '高中', '大学'];

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async (params?: any) => {
    try {
      setLoading(true);
      const response = await teacherApi.getList(params);
      const rawList = (response as any)?.list;
      const list: Teacher[] = Array.isArray(rawList)
        ? rawList.map((p: any) => ({
            id: String(p.id ?? p.user_id ?? Math.random()),
            name: p.real_name ?? p.name ?? '老师',
            avatar:
              p.avatar ??
              'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional+teacher+portrait%2C+smiling%2C+formal+attire&image_size=square',
            subjects: p.subjects ?? [],
            grade_range: p.grades ?? p.grade_range ?? [],
            hourly_rate: p.price_per_hour ?? p.hourly_rate ?? 0,
            rating: p.rating ?? 4.8,
            experience_years: p.experience_years ?? 0,
            bio: p.bio ?? '',
            verified: p.is_certified ?? p.verified ?? false,
          }))
        : [];
      setTeachers(list);
    } catch (error) {
      console.error('加载老师列表失败:', error);
      // 使用模拟数据
      setTeachers([
        {
          id: '1',
          name: '张老师',
          avatar: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional+teacher+portrait%2C+confident+smile%2C+formal+attire%2C+classroom+background&image_size=square',
          subjects: ['数学', '物理'],
          grade_range: ['初中', '高中'],
          hourly_rate: 150,
          rating: 4.8,
          experience_years: 8,
          bio: '重点中学数学教师，8年教学经验，擅长中考高考数学辅导',
          verified: true,
        },
        {
          id: '2',
          name: '李老师',
          avatar: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional+female+teacher+portrait%2C+kind+smile%2C+formal+attire%2C+book+in+hand&image_size=square',
          subjects: ['英语'],
          grade_range: ['小学', '初中', '高中'],
          hourly_rate: 120,
          rating: 4.9,
          experience_years: 6,
          bio: '英语专业八级，口语纯正，擅长雅思托福及中小学英语辅导',
          verified: true,
        },
        {
          id: '3',
          name: '王老师',
          avatar: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional+male+teacher+portrait%2C+warm+smile%2C+glasses%2C+scientist+appearance&image_size=square',
          subjects: ['化学', '生物'],
          grade_range: ['高中', '大学'],
          hourly_rate: 180,
          rating: 4.7,
          experience_years: 10,
          bio: '大学化学系教授，博士学位，专业功底深厚，教学经验丰富',
          verified: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    const params: any = {};
    if (filters.subject) params.subject = filters.subject;
    if (filters.grade) params.grade = filters.grade;
    if (filters.minRate) params.priceMin = Number(filters.minRate);
    if (filters.maxRate) params.priceMax = Number(filters.maxRate);
    if (filters.address) params.address = filters.address;
    loadTeachers(params);
  };

  const resetFilters = () => {
    setFilters({ subject: '', grade: '', minRate: '', maxRate: '', address: '' });
    loadTeachers();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">找老师</h1>
        
        {/* 筛选器 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">科目</label>
              <select
                value={filters.subject}
                onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部科目</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">年级</label>
              <select
                value={filters.grade}
                onChange={(e) => setFilters({ ...filters, grade: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部年级</option>
                {grades.map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">最低价格</label>
              <input
                type="number"
                value={filters.minRate}
                onChange={(e) => setFilters({ ...filters, minRate: e.target.value })}
                placeholder="元/小时"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">最高价格</label>
              <input
                type="number"
                value={filters.maxRate}
                onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
                placeholder="元/小时"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="flex items-end space-x-2">
              <button
                onClick={handleFilter}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <Search className="w-4 h-4 inline mr-1" />
                搜索
              </button>
              <button
                onClick={resetFilters}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 老师列表 */}
      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-500">加载中...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teachers.map((teacher) => (
            <div key={teacher.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6">
              <div className="flex items-start space-x-4">
                <img
                  src={teacher.avatar}
                  alt={teacher.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-semibold text-gray-900">{teacher.name}</h3>
                    {teacher.verified && (
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                        已认证
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1 mt-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600">{teacher.rating}</span>
                    <span className="text-sm text-gray-400">({teacher.experience_years}年经验)</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="flex flex-wrap gap-2 mb-3">
                  {teacher.subjects.map((subject) => (
                    <span key={subject} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                      {subject}
                    </span>
                  ))}
                </div>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {teacher.grade_range.map((grade) => (
                    <span key={grade} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                      {grade}
                    </span>
                  ))}
                </div>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{teacher.bio}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-blue-600">
                    <DollarSign className="w-4 h-4" />
                    <span className="font-semibold">{teacher.hourly_rate}/小时</span>
                  </div>
                  
                  <Link
                    to={`/teachers/${teacher.id}`}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    查看详情
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {!loading && teachers.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">暂无符合条件的老师</p>
        </div>
      )}
    </div>
  );
};

export default TeacherList;