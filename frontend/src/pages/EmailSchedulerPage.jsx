import React, { useEffect, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout.jsx';
import EmailTaskList from '../components/emails/EmailTaskList.jsx';
import EmailTaskForm from '../components/emails/EmailTaskForm.jsx';
import Modal from '../components/common/Modal.jsx';
import Alert from '../components/common/Alert.jsx';
import { fetchEmailTasks, createEmailTask, updateEmailTask, deleteEmailTask } from '../api/emails';

export default function EmailSchedulerPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await fetchEmailTasks();
      setTasks(data);
    } catch {
      setError('Could not load scheduled emails.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const handleSubmit = async (form) => {
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await updateEmailTask(editing.id, form);
        setSuccess('Scheduled email updated.');
      } else {
        await createEmailTask(form);
        setSuccess('Email scheduled.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(
        err.response?.data?.details?.[0]?.message || err.response?.data?.error || 'Could not save that email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Cancel the scheduled email "${task.subject}"?`)) return;
    try {
      await deleteEmailTask(task.id);
      setSuccess('Scheduled email cancelled.');
      await load();
    } catch {
      setError('Could not cancel that email.');
    }
  };

  return (
    <AppLayout title="Email Scheduler">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Scheduled emails</h2>
          <p className="text-sm text-ink/60">
            Bill reminders, check-ins, or anything else that should go out automatically.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Schedule email
        </button>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-pine-500 border-t-transparent" />
        </div>
      ) : (
        <EmailTaskList tasks={tasks} onEdit={openEdit} onDelete={handleDelete} onAdd={openAdd} />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit scheduled email' : 'Schedule an email'}>
        <EmailTaskForm
          task={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>
    </AppLayout>
  );
}
