import { Button, Layout, Space, Typography } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

function MainLayout({ user, onLogout, sidebar, children }) {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          paddingInline: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography.Title level={4} style={{ margin: 0 }}>
          NoteVault
        </Typography.Title>
        <Space>
          <Typography.Text>{user?.username}</Typography.Text>
          <Button icon={<LogoutOutlined />} onClick={onLogout}>
            Logout
          </Button>
        </Space>
      </Header>
      <Layout>
        <Sider width={300} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
          {sidebar}
        </Sider>
        <Content style={{ padding: 20 }}>{children}</Content>
      </Layout>
    </Layout>
  );
}

export default MainLayout;
