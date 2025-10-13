import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CreateActivityDto } from '../../types/itinerary';
import { useItinerary } from '../../hooks/useItinerary';

const CreateActivity: React.FC<{ theme: 'dark' | 'light' }> = ({ theme }) => {
  const { id } = useParams();
  const tripId = Number(id);
  const { addActivity } = useItinerary(tripId);
  const navigate = useNavigate();
  const [form, setForm] = useState<CreateActivityDto>({
    tripId,
    name: '',
    description: '',
    time: '',
    location: '',
    estimatedCost: 0
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addActivity(form);
    navigate(`/itinerary/${tripId}`);
  };

  return (
    <div className={`container mx-auto px-4 py-8 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className={`max-w-md mx-auto p-8 rounded-2xl shadow-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
        <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Add Activity</h2>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Name" className="w-full px-4 py-2 rounded" required />
          <input name="time" value={form.time} onChange={handleChange} type="time" className="w-full px-4 py-2 rounded" />
          <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className="w-full px-4 py-2 rounded" />
          <input name="estimatedCost" value={form.estimatedCost} onChange={e => setForm({ ...form, estimatedCost: Number(e.target.value) })} type="number" step="0.01" placeholder="Estimated Cost" className="w-full px-4 py-2 rounded" />
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="w-full px-4 py-2 rounded" rows={3} />
          <div className="flex gap-4 mt-6">
            <button type="button" onClick={() => navigate(-1)} className="flex-1 px-6 py-3 border rounded-lg">Cancel</button>
            <button type="submit" className={`flex-1 px-6 py-3 rounded-lg ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'}`}>Add</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateActivity;
