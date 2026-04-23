import { Button, Card, Form, Input, Typography, message } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { login } from '../services/authService';

const { Title, Text } = Typography;

function LoginPage() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const onFinish = async (values) => {
    try {
      const res = await login(values);
      authLogin(res.data.token, res.data.user);
      message.success('Login successful');
      navigate('/');
    } catch (error) {
      message.error(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      <Card style={{ width: 420 }}>
        <Title level={3} style={{ textAlign: 'center' }}>
          登录 NoteVault
        </Title>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" rules={[{ required: true }, { type: 'email' }]}>
            <Input prefix={<UserOutlined />} placeholder="Email" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            登录
          </Button>
        </Form>
        <Text style={{ display: 'block', textAlign: 'center', marginTop: 12 }}>
          没有账号？<Link to="/register">去注册</Link>
        </Text>
      </Card>
    </div>
  );
}

export default LoginPage;
