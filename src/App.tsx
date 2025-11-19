import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import Login from './pages/Login';
import Register from './pages/Register';
import TeacherList from './pages/TeacherList';
import TeacherDetail from './pages/TeacherDetail';
import OrderCreate from './pages/OrderCreate';
import Chat from './pages/Chat';
import LessonCenter from './pages/LessonCenter';
import Profile from './pages/Profile';
import Layout from './components/Layout';

function App() {
  const { user } = useStore();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
        <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<TeacherList />} />
          <Route path="teachers/:id" element={<TeacherDetail />} />
          <Route path="orders/create/:teacherId" element={<OrderCreate />} />
          <Route path="chat/:conversationId" element={<Chat />} />
          <Route path="lessons" element={<LessonCenter />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
