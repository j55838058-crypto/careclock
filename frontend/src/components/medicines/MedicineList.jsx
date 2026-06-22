import React from 'react';
import { Pill } from 'lucide-react';
import MedicineCard from './MedicineCard.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function MedicineList({ medicines, onEdit, onDelete, onRefill, onAdd }) {
  if (!medicines.length) {
    return (
      <EmptyState
        icon={Pill}
        title="No medicines yet"
        description="Add your first medicine to start getting reminders and tracking your stock."
        action={
          <button onClick={onAdd} className="btn-primary">
            Add a medicine
          </button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {medicines.map((m) => (
        <MedicineCard key={m.id} medicine={m} onEdit={onEdit} onDelete={onDelete} onRefill={onRefill} />
      ))}
    </div>
  );
}
