import { useMemo, useState } from 'react';
import { Button, Dropdown, Input, Modal, Popconfirm, Space, Tree, message } from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  FolderAddOutlined,
  MoreOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { buildTree } from '../utils/buildTree';
import {
  createDirectory,
  deleteDirectory,
  updateDirectory,
} from '../services/directoryService';

function DirectoryTree({ directories, selectedId, onSelect, onRefresh }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null);

  const treeData = useMemo(() => {
    const mapNode = (n) => ({
      key: n.id,
      title: n.name,
      children: n.children.map(mapNode),
    });
    return buildTree(directories).map(mapNode);
  }, [directories]);

  const showCreate = (parentId = null) => {
    setEditing({ id: null, parentId });
    setName('');
    setOpen(true);
  };

  const showRename = (id, currentName) => {
    setEditing({ id, parentId: null });
    setName(currentName);
    setOpen(true);
  };

  const onSubmit = async () => {
    if (!name.trim()) {
      message.warning('Directory name cannot be empty');
      return;
    }

    try {
      if (editing?.id) {
        await updateDirectory(editing.id, { name: name.trim() });
      } else {
        await createDirectory({ name: name.trim(), parent_id: editing?.parentId });
      }
      setOpen(false);
      setName('');
      setEditing(null);
      await onRefresh();
      message.success('Saved');
    } catch (error) {
      message.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteDirectory(id);
      if (selectedId === id) onSelect(null);
      await onRefresh();
      message.success('Deleted');
    } catch (error) {
      message.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const menuItems = (node) => [
    {
      key: 'add',
      icon: <FolderAddOutlined />,
      label: 'Add subdirectory',
      onClick: () => showCreate(node.key),
    },
    {
      key: 'rename',
      icon: <EditOutlined />,
      label: 'Rename',
      onClick: () => showRename(node.key, node.title),
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: (
        <Popconfirm title="Delete this directory?" onConfirm={() => onDelete(node.key)}>
          <span>Delete</span>
        </Popconfirm>
      ),
      danger: true,
    },
  ];

  return (
    <div style={{ padding: 12 }}>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
        <strong>Directories</strong>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={() => showCreate()}>
          New
        </Button>
      </Space>

      <Tree
        selectedKeys={selectedId ? [selectedId] : []}
        onSelect={(keys) => onSelect(keys[0] || null)}
        treeData={treeData}
        defaultExpandAll
        titleRender={(node) => (
          <Space size={6}>
            <span>{node.title}</span>
            <Dropdown menu={{ items: menuItems(node) }} trigger={['click']}>
              <Button size="small" type="text" icon={<MoreOutlined />} />
            </Dropdown>
          </Space>
        )}
      />

      <Modal
        title={editing?.id ? 'Rename directory' : 'Create directory'}
        open={open}
        onOk={onSubmit}
        onCancel={() => setOpen(false)}
      >
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} />
      </Modal>
    </div>
  );
}

export default DirectoryTree;
