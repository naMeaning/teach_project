## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend]
    B --> C[Express Backend API]
    C --> D[Supabase Database]
    C --> E[IM SDK Service]
    C --> F[Payment Service]
    
    subgraph "Frontend Layer"
        B[B[React + TypeScript + Vite]]
    end
    
    subgraph "Backend Layer"
        C[C[Express + TypeScript]]
        G[Authentication Service]
        H[File Storage Service]
    end
    
    subgraph "Data Layer"
        D[D[Supabase PostgreSQL]]
        I[Redis Cache]
    end
    
    subgraph "External Services"
        E[E[IM SDK]]
        F[F[WeChat/Alipay]]
        J[SMS Service]
        K[OSS Storage]
    end
```

## 2. Technology Description

* **Frontend**: React\@18 + TypeScript\@5 + TailwindCSS\@3 + Vite\@4

* **Backend**: Express\@4 + TypeScript\@5 + Node.js\@18

* **Database**: Supabase (PostgreSQL\@15) + Redis\@7 (缓存)

* **Authentication**: Supabase Auth + JWT Token

* **File Storage**:阿里云OSS + CDN加速

* **即时通讯**: 环信IM SDK / 腾讯IM SDK

* **支付系统**: 微信支付@3 + 支付宝SDK\@4

* **部署运维**: Docker + Nginx + PM2 + 阿里云监控

## 3. Route definitions

| Route                    | Purpose         |
| ------------------------ | --------------- |
| /                        | 首页，展示推荐老师和搜索功能  |
| /teacher/:id             | 老师详情页，展示老师档案和评价 |
| /order/:teacherId        | 下单页面，选择课程和支付    |
| /chat/:orderId           | 即时沟通页面，支持文字语音聊天 |
| /teacher/register        | 老师入驻页面，提交资质认证   |
| /teacher/center          | 老师个人中心，管理课程和收入  |
| /prepare-lesson          | 备课中心，管理课件和题库    |
| /study-record/:studentId | 学情记录页面，查看学习报告   |
| /profile                 | 个人中心，管理个人信息和订单  |
| /login                   | 登录页面，支持手机号和微信登录 |
| /register                | 注册页面，选择用户类型     |

## 4. API definitions

### 4.1 Authentication APIs

```
POST /api/auth/register
```

Request:

| Param Name       | Param Type | isRequired | Description          |
| ---------------- | ---------- | ---------- | -------------------- |
| phone            | string     | true       | 手机号                  |
| password         | string     | true       | 密码                   |
| userType         | string     | true       | 用户类型: parent/teacher |
| verificationCode | string     | true       | 短信验证码                |

Response:

```json
{
  "success": true,
  "data": {
    "userId": "uuid",
    "token": "jwt_token",
    "userType": "parent"
  }
}
```

```
POST /api/auth/login
```

Request:

| Param Name | Param Type | isRequired | Description |
| ---------- | ---------- | ---------- | ----------- |
| phone      | string     | true       | 手机号         |
| password   | string     | true       | 密码          |

### 4.2 Teacher APIs

```
GET /api/teachers
```

Query Parameters:

| Param Name | Param Type | isRequired | Description |
| ---------- | ---------- | ---------- | ----------- |
| subject    | string     | false      | 学科筛选        |
| grade      | string     | false      | 年级筛选        |
| priceMin   | number     | false      | 最低价格        |
| priceMax   | number     | false      | 最高价格        |
| page       | number     | true       | 页码          |
| limit      | number     | true       | 每页条数        |

```
POST /api/teachers/register
```

Request:

| Param Name         | Param Type | isRequired | Description |
| ------------------ | ---------- | ---------- | ----------- |
| name               | string     | true       | 真实姓名        |
| idCard             | string     | true       | 身份证号        |
| education          | string     | true       | 学历信息        |
| certificates       | array      | true       | 教师资格证书      |
| teachingExperience | number     | true       | 教学年限        |
| subjects           | array      | true       | 授课科目        |
| price              | number     | true       | 课时费用        |

### 4.3 Order APIs

```
POST /api/orders/create
```

Request:

| Param Name   | Param Type | isRequired | Description |
| ------------ | ---------- | ---------- | ----------- |
| teacherId    | string     | true       | 老师ID        |
| subject      | string     | true       | 科目          |
| grade        | string     | true       | 年级          |
| totalHours   | number     | true       | 总课时         |
| pricePerHour | number     | true       | 每小时价格       |
| schedule     | array      | true       | 上课时间安排      |

### 4.4 Payment APIs

```
POST /api/payments/create
```

Request:

| Param Name    | Param Type | isRequired | Description         |
| ------------- | ---------- | ---------- | ------------------- |
| orderId       | string     | true       | 订单ID                |
| paymentMethod | string     | true       | 支付方式: wechat/alipay |
| amount        | number     | true       | 支付金额                |

### 4.5 Study Record APIs

```
POST /api/study-records
```

Request:

| Param Name  | Param Type | isRequired | Description |
| ----------- | ---------- | ---------- | ----------- |
| orderId     | string     | true       | 订单ID        |
| studentId   | string     | true       | 学生ID        |
| content     | string     | true       | 学习内容        |
| performance | string     | true       | 表现评价        |
| homework    | string     | false      | 作业安排        |

## 5. Server architecture diagram

```mermaid
graph TD
    A[API Gateway] --> B[Auth Middleware]
    B --> C[Controller Layer]
    C --> D[Service Layer]
    D --> E[Repository Layer]
    E --> F[(Supabase DB)]
    
    C --> G[Payment Service]
    C --> H[IM Service]
    C --> I[File Service]
    
    subgraph "Request Pipeline"
        A
        B
    end
    
    subgraph "Business Logic"
        C
        D
    end
    
    subgraph "Data Access"
        E
        F
    end
    
    subgraph "External Integration"
        G
        H
        I
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USER ||--o{ TEACHER_PROFILE : has_one
    USER ||--o{ ORDER : places
    USER ||--o{ STUDY_RECORD : creates
    USER ||--o{ MESSAGE : sends
    USER ||--o{ REVIEW : writes
    
    TEACHER_PROFILE ||--o{ ORDER : receives
    TEACHER_PROFILE ||--o{ COURSEWARE : owns
    TEACHER_PROFILE ||--o{ QUESTION : creates
    
    ORDER ||--o{ PAYMENT : has_one
    ORDER ||--o{ STUDY_RECORD : contains
    ORDER ||--o{ MESSAGE : generates
    
    USER {
        UUID id PK
        string phone UK
        string email UK
        string password_hash
        string user_type
        string avatar
        boolean is_verified
        timestamp created_at
        timestamp updated_at
    }
    
    TEACHER_PROFILE {
        UUID id PK
        UUID user_id FK
        string real_name
        string id_card
        string education
        integer experience_years
        string subjects
        string grades
        decimal price_per_hour
        string bio
        boolean is_certified
        timestamp certified_at
    }
    
    ORDER {
        UUID id PK
        UUID parent_id FK
        UUID teacher_id FK
        string subject
        string grade
        integer total_hours
        decimal total_amount
        string status
        json schedule
        timestamp created_at
        timestamp completed_at
    }
    
    PAYMENT {
        UUID id PK
        UUID order_id FK
        string payment_method
        decimal amount
        string status
        string transaction_id
        timestamp paid_at
        json metadata
    }
    
    STUDY_RECORD {
        UUID id PK
        UUID order_id FK
        UUID student_id FK
        UUID teacher_id FK
        string content
        string performance
        string homework
        decimal score
        timestamp created_at
    }
    
    MESSAGE {
        UUID id PK
        UUID sender_id FK
        UUID receiver_id FK
        UUID order_id FK
        string content
        string message_type
        boolean is_read
        timestamp created_at
    }
    
    REVIEW {
        UUID id PK
        UUID order_id FK
        UUID reviewer_id FK
        UUID teacher_id FK
        integer rating
        string content
        json tags
        timestamp created_at
    }
    
    COURSEWARE {
        UUID id PK
        UUID teacher_id FK
        string title
        string description
        string file_url
        string file_type
        json tags
        timestamp created_at
    }
    
    QUESTION {
        UUID id PK
        UUID teacher_id FK
        string subject
        string content
        string answer
        string difficulty
        json knowledge_points
        timestamp created_at
    }
```

### 6.2 Data Definition Language

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('parent', 'teacher')),
    avatar VARCHAR(500),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Teacher profiles table
CREATE TABLE teacher_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    real_name VARCHAR(100) NOT NULL,
    id_card VARCHAR(18) NOT NULL,
    education VARCHAR(200),
    experience_years INTEGER DEFAULT 0,
    subjects JSON NOT NULL,
    grades JSON NOT NULL,
    price_per_hour DECIMAL(10,2) NOT NULL,
    bio TEXT,
    is_certified BOOLEAN DEFAULT FALSE,
    certified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES users(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    subject VARCHAR(50) NOT NULL,
    grade VARCHAR(20) NOT NULL,
    total_hours INTEGER NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'in_progress', 'completed', 'cancelled')),
    schedule JSON NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Payments table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('wechat', 'alipay')),
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed')),
    transaction_id VARCHAR(100),
    paid_at TIMESTAMP WITH TIME ZONE,
    metadata JSON,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Study records table
CREATE TABLE study_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    performance VARCHAR(20) CHECK (performance IN ('excellent', 'good', 'average', 'poor')),
    homework TEXT,
    score DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'voice', 'file')),
    file_url VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews table
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    content TEXT,
    tags JSON,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_type ON users(user_type);
CREATE INDEX idx_orders_parent ON orders(parent_id);
CREATE INDEX idx_orders_teacher ON orders(teacher_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_study_records_order ON study_records(order_id);
CREATE INDEX idx_reviews_teacher ON reviews(teacher_id);

-- Grant permissions
GRANT SELECT ON users TO anon;
GRANT SELECT ON teacher_profiles TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON teacher_profiles TO authenticated;
GRANT ALL PRIVILEGES ON orders TO authenticated;
GRANT ALL PRIVILEGES ON payments TO authenticated;
GRANT ALL PRIVILEGES ON study_records TO authenticated;
GRANT ALL PRIVILEGES ON messages TO authenticated;
GRANT ALL PRIVILEGES ON reviews TO authenticated;
```

## 7. Security & Compliance

### 7.1 资质审核安全

* 身份证OCR识别和公安库比对

* 学历证书学信网验证

* 教师资格证官方验证

* 人脸识别活体检测

* 人工二次审核机制

### 7.2 内容安全风控

* 即时通讯内容实时审核

* 敏感词过滤和图片鉴黄

* 语音通话录音存储备查

* 用户举报快速响应机制

* 违规内容自动下架

### 7.3 支付安全合规

* 支付牌照合规申请

* 用户资金银行托管

* 交易资金担保机制

* 税务合规自动申报

* 反洗钱监控系统

### 7.4 数据安全保护

* 用户隐私数据加密存储

* 传输过程HTTPS加密

* 数据库访问权限控制

* 定期数据备份策略

* GDPR合规数据处理

## 8. Deployment & Operations

### 8.1 边缘缓存策略

* 静态资源CDN全球分发

* API响应Redis缓存

* 图片资源WebP格式优化

* 数据库查询结果缓存

* 用户会话分布式存储

### 8.2 生命周期管理

* 开发环境Docker容器化

* 测试环境自动化部署

* 生产环境蓝绿部署

* 数据库迁移版本控制

* 配置管理环境分离

### 8.3 监控告警体系

* 应用性能监控(APM)

* 服务器资源监控

* 数据库性能监控

* 错误日志收集分析

* 业务指标实时监控

* 异常告警多渠道通知

### 8.4 灾备恢复方案

* 数据库主从备份

* 跨区域容灾部署

* 定期备份验证测试

* 故障自动切换

* 数据恢复时间目标(RTO) < 1小时

