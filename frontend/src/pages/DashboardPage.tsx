import { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Breadcrumb,
  Button,
  Empty,
  Form,
  Input,
  Layout,
  List,
  Modal,
  Space,
  Spin,
  Typography,
  message,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  FolderAddOutlined,
  FileAddOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import type { DirectoryTreeNode, Note, NoteSummary } from '../types';

const { Sider, Content } = Layout;

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [directories, setDirectories] = useState<DirectoryTreeNode[]>([]);
  const [selectedDirectoryId, setSelectedDirectoryId] = useState<string | null>(null);
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(false);
  const [directoryModalOpen, setDirectoryModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [renamingDirectory, setRenamingDirectory] = useState<DirectoryTreeNode | null>(null);
  const [directoryForm] = Form.useForm<{ name: string }>();
  const [noteForm] = Form.useForm<{ title: string; content: string }>();

  const directoryFlatList = useMemo(() => {
    const result: DirectoryTreeNode[] = [];
    const walk = (nodes: DirectoryTreeNode[]) => {
      nodes.forEach((node) => {
        result.push(node);
        walk(node.children || []);
      });
    };
    walk(directories);
    return result;
  }, [directories]);

  const selectedDirectory = directoryFlatList.find((d) => d.id === selectedDirectoryId) ?? null;

  const loadDirectories = async () => {
    const res = await api.get('/directories');
    setDirectories(res.data.data);
    if (!selectedDirectoryId && res.data.data.length > 0) {
      setSelectedDirectoryId(res.data.data[0].id);
    }
  };

  const loadNotes = async (directoryId: string) => {
    const res = await api.get<{
      success: true;
      data: { notes: NoteSummary[]; total: number; page: number; limit: number };
    }>('/notes', { params: { directory_id: directoryId, page: 1, limit: 20 } });
    setNotes(res.data.data.notes);
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        await loadDirectories();
      } catch {
        message.error('Unable to fetch directories.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedDirectoryId) return;
    loadNotes(selectedDirectoryId).catch(() => message.error('Unable to fetch notes.'));
  }, [selectedDirectoryId]);

  const createOrRenameDirectory = async () => {
    const values = await directoryForm.validateFields();
    if (renamingDirectory) {
      await api.put(`/directories/${renamingDirectory.id}`, { name: values.name });
      message.success(`Folder renamed to '${values.name}'.`);
    } else {
      await api.post('/directories', {
        name: values.name,
        parent_id: selectedDirectoryId,
      });
      message.success(`Folder '${values.name}' created successfully.`);
    }
    setDirectoryModalOpen(false);
    setRenamingDirectory(null);
    directoryForm.resetFields();
    await loadDirectories();
  };

  const deleteDirectory = async (dir: DirectoryTreeNode) => {
    Modal.confirm({
      title: `Delete ${dir.name}?`,
      content: 'This action cannot be undone. All notes inside this folder will also be deleted.',
      okButtonProps: { danger: true },
      onOk: async () => {
        await api.delete(`/directories/${dir.id}`);
        message.success(`Folder '${dir.name}' and all its notes deleted.`);
        setSelectedDirectoryId(null);
        setSelectedNote(null);
        await loadDirectories();
      },
    });
  };

  const openNewNote = () => {
    if (!selectedDirectoryId) {
      message.warning('Please select a folder first.');
      return;
    }
    setSelectedNote(null);
    noteForm.resetFields();
    setNoteModalOpen(true);
  };

  const editNote = async (id: string) => {
    const res = await api.get(`/notes/${id}`);
    setSelectedNote(res.data.data);
    noteForm.setFieldsValue({
      title: res.data.data.title,
      content: res.data.data.content ?? '',
    });
    setNoteModalOpen(true);
  };

  const submitNote = async () => {
    const values = await noteForm.validateFields();
    if (!selectedDirectoryId) return;
    if (selectedNote) {
      await api.put(`/notes/${selectedNote.id}`, values);
      message.success(`Note '${values.title}' saved.`);
    } else {
      await api.post('/notes', {
        ...values,
        directory_id: selectedDirectoryId,
      });
      message.success(`Note '${values.title}' created successfully.`);
    }
    setNoteModalOpen(false);
    noteForm.resetFields();
    await loadNotes(selectedDirectoryId);
  };

  const removeNote = async (note: NoteSummary) => {
    await api.delete(`/notes/${note.id}`);
    message.success(`Note '${note.title}' deleted.`);
    if (selectedDirectoryId) {
      await loadNotes(selectedDirectoryId);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={300} theme="light" style={{ padding: 16, borderRight: '1px solid #f0f0f0' }}>
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Space style={{ justifyContent: 'space-between', width: '100%' }}>
            <Space>
              <Avatar>{user?.email?.[0]?.toUpperCase() ?? 'U'}</Avatar>
              <Typography.Text>{user?.email}</Typography.Text>
            </Space>
            <Button icon={<LogoutOutlined />} onClick={logout}>
              Logout
            </Button>
          </Space>
          <Button
            type="dashed"
            icon={<FolderAddOutlined />}
            onClick={() => {
              setRenamingDirectory(null);
              setDirectoryModalOpen(true);
            }}
            block
          >
            New Folder
          </Button>
          {loading ? (
            <Spin />
          ) : directoryFlatList.length === 0 ? (
            <Empty description="No folders yet. Create one to get started!" />
          ) : (
            <List
              bordered
              dataSource={directoryFlatList}
              renderItem={(item) => (
                <List.Item
                  style={{
                    background: selectedDirectoryId === item.id ? '#e6f4ff' : 'transparent',
                    cursor: 'pointer',
                  }}
                  onClick={() => setSelectedDirectoryId(item.id)}
                  actions={[
                    <Button
                      key="rename"
                      type="text"
                      icon={<EditOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenamingDirectory(item);
                        directoryForm.setFieldsValue({ name: item.name });
                        setDirectoryModalOpen(true);
                      }}
                    />,
                    <Button
                      key="delete"
                      danger
                      type="text"
                      icon={<DeleteOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        void deleteDirectory(item);
                      }}
                    />,
                  ]}
                >
                  {item.name}
                </List.Item>
              )}
            />
          )}
        </Space>
      </Sider>
      <Content style={{ padding: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Breadcrumb
            items={[
              { title: 'Dashboard' },
              { title: selectedDirectory?.name ?? 'No Folder Selected' },
            ]}
          />
          <Space style={{ justifyContent: 'space-between', width: '100%' }}>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Notes
            </Typography.Title>
            <Button type="primary" icon={<FileAddOutlined />} onClick={openNewNote}>
              New Note
            </Button>
          </Space>
          {selectedDirectoryId ? (
            notes.length === 0 ? (
              <Empty description="No notes yet. Create your first note!" />
            ) : (
              <List
                bordered
                dataSource={notes}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button key="edit" type="link" onClick={() => void editNote(item.id)}>
                        Edit
                      </Button>,
                      <Button
                        key="delete"
                        danger
                        type="link"
                        onClick={() => void removeNote(item)}
                      >
                        Delete
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={item.title}
                      description={new Date(item.updated_at).toLocaleString()}
                    />
                  </List.Item>
                )}
              />
            )
          ) : (
            <Empty description="Select a folder to view notes." />
          )}
        </Space>
      </Content>

      <Modal
        open={directoryModalOpen}
        title={renamingDirectory ? 'Rename Folder' : 'Create Folder'}
        onCancel={() => setDirectoryModalOpen(false)}
        onOk={() => void createOrRenameDirectory()}
        okText={renamingDirectory ? 'Rename' : 'Create'}
      >
        <Form form={directoryForm} layout="vertical">
          <Form.Item
            name="name"
            label="Folder Name"
            rules={[{ required: true, message: 'Name is required' }]}
          >
            <Input maxLength={100} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={noteModalOpen}
        title={selectedNote ? 'Edit Note' : 'Create Note'}
        onCancel={() => setNoteModalOpen(false)}
        onOk={() => void submitNote()}
        okText="Save"
        width={800}
      >
        <Form form={noteForm} layout="vertical">
          <Form.Item
            name="title"
            label="Title"
            rules={[{ required: true, message: 'Title is required.' }]}
          >
            <Input maxLength={200} />
          </Form.Item>
          <Form.Item name="content" label="Content">
            <Input.TextArea rows={12} />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}
