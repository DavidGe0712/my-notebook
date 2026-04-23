import { Button, Empty, List, Popconfirm, Space, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { createNote, deleteNote } from '../services/noteService';

const { Text } = Typography;

function NoteList({ notes, loading, directoryId, onSelect, onRefresh }) {
  const onCreate = async () => {
    if (!directoryId) {
      message.warning('Please select a directory first');
      return;
    }

    try {
      const res = await createNote({
        title: 'Untitled Note',
        content: '',
        directory_id: directoryId,
      });
      await onRefresh();
      onSelect(res.data);
    } catch (error) {
      message.error(error.response?.data?.message || 'Create note failed');
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteNote(id);
      await onRefresh();
      message.success('Deleted');
    } catch (error) {
      message.error(error.response?.data?.message || 'Delete failed');
    }
  };

  if (!directoryId) {
    return <Empty description="Select a directory" />;
  }

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text strong style={{ fontSize: 18 }}>
          Notes
        </Text>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
          New Note
        </Button>
      </Space>

      <List
        loading={loading}
        dataSource={notes}
        locale={{ emptyText: 'No notes yet' }}
        renderItem={(note) => (
          <List.Item
            actions={[
              <Button type="text" icon={<EditOutlined />} onClick={() => onSelect(note)} />,
              <Popconfirm title="Delete note?" onConfirm={() => onDelete(note.id)}>
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Popconfirm>,
            ]}
          >
            <List.Item.Meta
              title={note.title}
              description={new Date(note.created_at).toLocaleString()}
            />
          </List.Item>
        )}
      />
    </div>
  );
}

export default NoteList;
