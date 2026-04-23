import { useEffect, useState } from 'react';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, Input, Space, message } from 'antd';
import RichTextEditor from './RichTextEditor';
import { sanitizeHtml } from '../utils/sanitize';
import { updateNote } from '../services/noteService';

function NoteEditor({ note, onBack, onSaved }) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(note?.title || '');
    setContent(note?.content || '');
  }, [note?.id]);

  const onSave = async () => {
    if (!title.trim()) {
      message.warning('Title cannot be empty');
      return;
    }

    try {
      setSaving(true);
      await updateNote(note.id, { title: title.trim(), content: sanitizeHtml(content) });
      message.success('Saved');
      await onSaved();
    } catch (error) {
      message.error(error.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Space style={{ marginBottom: 12 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
          Back
        </Button>
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={onSave}>
          Save
        </Button>
      </Space>

      <Input
        size="large"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note title"
        style={{ marginBottom: 12 }}
      />

      <RichTextEditor value={content} onChange={setContent} />
    </div>
  );
}

export default NoteEditor;
