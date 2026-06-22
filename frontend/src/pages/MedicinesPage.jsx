import React, { useEffect, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout.jsx';
import MedicineList from '../components/medicines/MedicineList.jsx';
import MedicineForm from '../components/medicines/MedicineForm.jsx';
import Modal from '../components/common/Modal.jsx';
import Alert from '../components/common/Alert.jsx';
import {
  fetchMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  refillMedicine,
} from '../api/medicines';

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await fetchMedicines();
      setMedicines(data);
    } catch {
      setError('Could not load your medicines.');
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

  const openEdit = (medicine) => {
    setEditing(medicine);
    setModalOpen(true);
  };

  const handleSubmit = async (form) => {
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await updateMedicine(editing.id, form);
        setSuccess('Medicine updated.');
      } else {
        await createMedicine(form);
        setSuccess('Medicine added.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.details?.[0]?.message || err.response?.data?.error || 'Could not save medicine.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (medicine) => {
    if (!window.confirm(`Remove ${medicine.name} and its schedule?`)) return;
    try {
      await deleteMedicine(medicine.id);
      setSuccess('Medicine removed.');
      await load();
    } catch {
      setError('Could not remove that medicine.');
    }
  };

  const handleRefill = async (medicine, amount) => {
    if (!amount || amount < 1) return;
    try {
      await refillMedicine(medicine.id, amount);
      setSuccess(`Added ${amount} pills to ${medicine.name}.`);
      await load();
    } catch {
      setError('Could not update stock.');
    }
  };

  return (
    <AppLayout title="Medicines">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Your medicines</h2>
          <p className="text-sm text-ink/60">Manage dosage, schedule, and stock for each medicine.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add medicine
        </button>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-pine-500 border-t-transparent" />
        </div>
      ) : (
        <MedicineList
          medicines={medicines}
          onEdit={openEdit}
          onDelete={handleDelete}
          onRefill={handleRefill}
          onAdd={openAdd}
        />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit medicine' : 'Add a medicine'}>
        <MedicineForm
          medicine={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>
    </AppLayout>
  );
}
