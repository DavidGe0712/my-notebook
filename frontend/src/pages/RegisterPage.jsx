import { Button, Card, Form, Input, Typography, message } from 'antd';
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { register } from '../services/authService';

const { Title, Text } = Typography;

function RegisterPage() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const onFinish = async (values) => {
    try {
      const res = await register(values);
      authLogin(res.data.token, res.data.user);
      message.success('Register successful');
      navigate('/');
    } catch (error) {
      message.error(error.response?.data?.message || 'Register failed');
    }
  };

  return (
    <div className="auth-page">
      <Card style={{ width: 420 }}>
        <Title level={3} style={{ textAlign: 'center' }}>
          注册 NoteVault
        </Title>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="username" rules={[{ required: true }, { min: 3 }, { max: 50 }]}>
            <Input prefix={<UserOutlined />} placeholder="Username" />
          </Form.Item>
          <Form.Item name="email" rules={[{ required: true }, { type: 'email' }]}>
            <Input prefix={<MailOutlined />} placeholder="Email" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true }, { min: 6 }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            注册
          </Button>
        </Form>
        <Text style={{ display: 'block', textAlign: 'center', marginTop: 12 }}>
          已有账号？<Link to="/login">去登录</Link>
        </Text>
      </Card>
    </div>
  );
}

export default RegisterPage;
