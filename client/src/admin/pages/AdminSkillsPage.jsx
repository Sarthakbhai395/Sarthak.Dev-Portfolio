import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Trash2 } from 'lucide-react';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { invalidatePortfolio } from '@/store/slices/portfolioSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { SKILL_CATEGORIES } from '@/constants/portfolio';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { AdminInput, AdminSelect } from '@/admin/components/AdminFieldHelpers';

export default function AdminSkillsPage() {
  const dispatch = useDispatch();
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    name: '',
    category: SKILL_CATEGORIES[0],
    proficiencyLevel: 'Core',
    displayOrder: 1,
    status: 'published',
  });

  const load = useCallback(async () => {
    const data = await portfolioApi.adminGetSkills();
    setSkills(data || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await portfolioApi.adminCreateSkill({
        ...form,
        name: form.name.trim(),
        displayOrder: Number(form.displayOrder) || 0,
      });
      setForm((f) => ({ ...f, name: '' }));
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'success', title: 'Skill added' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Error', message: extractErrorMessage(err) }));
    }
  };

  const handleDelete = async (id) => {
    try {
      await portfolioApi.adminDeleteSkill(id);
      dispatch(invalidatePortfolio());
      dispatch(pushToast({ variant: 'info', title: 'Skill removed' }));
      await load();
    } catch (err) {
      dispatch(pushToast({ variant: 'error', title: 'Error', message: extractErrorMessage(err) }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="mono-label">Capabilities Matrix</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-bone-50">Technical Skills</h1>
      </div>

      <form onSubmit={handleAdd} className="editorial-surface grid gap-4 p-5 sm:grid-cols-5 sm:items-end">
        <AdminInput
          id="skill-name"
          label="Skill Name"
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="e.g., PostgreSQL"
        />
        <AdminSelect
          id="skill-cat"
          label="Category"
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          options={SKILL_CATEGORIES.map((c) => ({ value: c, label: c }))}
        />
        <AdminSelect
          id="skill-level"
          label="Level"
          value={form.proficiencyLevel}
          onChange={(e) => setForm((f) => ({ ...f, proficiencyLevel: e.target.value }))}
          options={[
            { value: 'Core', label: 'Core' },
            { value: 'Proficient', label: 'Proficient' },
            { value: 'Familiar', label: 'Familiar' },
          ]}
        />
        <AdminInput
          id="skill-order"
          label="Order"
          type="number"
          value={form.displayOrder}
          onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
        />
        <Button type="submit" variant="primary" size="md">
          <Plus className="h-4 w-4" /> Add Skill
        </Button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category) => {
          const catSkills = skills.filter((s) => s.category === category);
          return (
            <div key={category} className="editorial-surface p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-charcoal-700 pb-2">
                <h2 className="font-display text-sm font-semibold text-bone-100">{category}</h2>
                <span className="font-mono text-xs text-lime-accent">{catSkills.length}</span>
              </div>
              {catSkills.length === 0 ? (
                <p className="text-xs text-bone-500">No skills in this category.</p>
              ) : (
                <ul className="space-y-2">
                  {catSkills.map((s) => (
                    <li key={s._id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-bone-200">{s.name}</span>
                        {s.proficiencyLevel && <Tag>{s.proficiencyLevel}</Tag>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(s._id)}
                        aria-label={`Delete ${s.name}`}
                        className="text-bone-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

