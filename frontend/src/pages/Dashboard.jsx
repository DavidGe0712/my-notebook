import { useCallback, useEffect, useState } from 'react';
import { Empty, message } from 'antd';
import DirectoryTree from '../components/DirectoryTree';
import NoteList from '../components/NoteList';
import NoteEditor from '../components/NoteEditor';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../contexts/AuthContext';
import { getDirectories } from '../services/directoryService';
import { getNotes } from '../services/noteService';

function Dashboard() {
  const { user, logout } = useAuth();
  const [directories, setDirectories] = useState([]);
  const [selectedDirectoryId, setSelectedDirectoryId] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);

  const loadDirectories = useCallback(async () => {
    try {
      const res = await getDirectories();
      setDirectories(res.data);
      if (!selectedDirectoryId && res.data.length > 0) {
        setSelectedDirectoryId(res.data[0].id);
      }
    } catch {
      message.error('Failed to load directories');
    }
  }, [selectedDirectoryId]);

  const loadNotes = useCallback(async () => {
    if (!selectedDirectoryId) {
      setNotes([]);
      return;
    }

    try {
      setLoadingNotes(true);
      const res = await getNotes(selectedDirectoryId);
      setNotes(res.data.notes);
      if (selectedNote) {
        const refreshed = res.data.notes.find((n) => n.id === selectedNote.id);
        setSelectedNote(refreshed || null);
      }
    } catch {
      message.error('Failed to load notes');
    } finally {
      setLoadingNotes(false);
    }
  }, [selectedDirectoryId, selectedNote]);

  useEffect(() => {
    void loadDirectories();
  }, [loadDirectories]);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  return (
    <MainLayout
      user={user}
      onLogout={logout}
      sidebar={
        <DirectoryTree
          directories={directories}
          selectedId={selectedDirectoryId}
          onSelect={setSelectedDirectoryId}
          onRefresh={loadDirectories}
        />
      }
    >
      {selectedNote ? (
        <NoteEditor note={selectedNote} onBack={() => setSelectedNote(null)} onSaved={loadNotes} />
      ) : selectedDirectoryId ? (
        <NoteList
          notes={notes}
          loading={loadingNotes}
          directoryId={selectedDirectoryId}
          onSelect={setSelectedNote}
          onRefresh={loadNotes}
        />
      ) : (
        <Empty description="Create or select a directory" />
      )}
    </MainLayout>
  );
}

export default Dashboard;
