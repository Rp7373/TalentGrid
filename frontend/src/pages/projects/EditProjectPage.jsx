import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Select from '../../components/common/Select';
import FormField from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import useToast from '../../hooks/useToast';
import { getProjectById, updateProject } from '../../services/project.service';

const CATEGORY_OPTIONS = [
  { value: 'Web Development', label: 'Web Development' },
  { value: 'Mobile Development', label: 'Mobile Development' },
  { value: 'AI & Machine Learning', label: 'AI & Machine Learning' },
  { value: 'Data Science & Analytics', label: 'Data Science & Analytics' },
  { value: 'UI/UX Design', label: 'UI/UX Design' },
  { value: 'Cloud & DevOps', label: 'Cloud & DevOps' },
  { value: 'Cybersecurity', label: 'Cybersecurity' },
  { value: 'Quality Assurance', label: 'Quality Assurance' },
  { value: 'Technical Writing', label: 'Technical Writing' },
  { value: 'Other', label: 'Other' },
];

const WORK_MODE_OPTIONS = [
  { value: 'Remote', label: 'Remote' },
  { value: 'On-site', label: 'On-site' },
  { value: 'Hybrid', label: 'Hybrid' },
];

const BUDGET_TYPE_OPTIONS = [
  { value: 'Fixed', label: 'Fixed Price' },
  { value: 'Range', label: 'Budget Range' },
  { value: 'Hourly', label: 'Hourly Rate' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'All Levels', label: 'All Levels Welcome' },
  { value: 'Beginner', label: 'Beginner / Entry Level' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Expert', label: 'Expert / Advanced' },
];

const DURATION_OPTIONS = [
  { value: '1-2 Weeks', label: '1 - 2 Weeks' },
  { value: '1 Month', label: '1 Month' },
  { value: '2-3 Months', label: '2 - 3 Months' },
  { value: '3-6 Months', label: '3 - 6 Months' },
  { value: '6+ Months', label: '6+ Months' },
];

export default function EditProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('Draft');

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    description: '',
    category: 'Web Development',
    budgetType: 'Fixed',
    minBudget: '',
    maxBudget: '',
    currency: 'INR',
    duration: '1-3 Months',
    startDate: '',
    applicationDeadline: '',
    openings: 1,
    workMode: 'Remote',
    location: 'Remote',
    experienceLevel: 'All Levels',
    requirements: '',
  });

  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');

  const [deliverables, setDeliverables] = useState([]);
  const [deliverableInput, setDeliverableInput] = useState('');

  useEffect(() => {
    async function loadProject() {
      try {
        setIsLoading(true);
        setError(null);
        const res = await getProjectById(id);
        const p = res.project;

        setCurrentStatus(p.status);

        const formatDateStr = (dateVal) => {
          if (!dateVal) return '';
          const d = new Date(dateVal);
          return d.toISOString().split('T')[0];
        };

        setFormData({
          title: p.title || '',
          summary: p.summary || '',
          description: p.description || '',
          category: p.category || 'Web Development',
          budgetType: p.budgetType || 'Fixed',
          minBudget: p.minBudget?.toString() || '',
          maxBudget: p.maxBudget?.toString() || '',
          currency: p.currency || 'INR',
          duration: p.duration || '1-3 Months',
          startDate: formatDateStr(p.startDate),
          applicationDeadline: formatDateStr(p.applicationDeadline),
          openings: p.openings || 1,
          workMode: p.workMode || 'Remote',
          location: p.location || 'Remote',
          experienceLevel: p.experienceLevel || 'All Levels',
          requirements: p.requirements || '',
        });

        setSkills(p.skills || []);
        setDeliverables(p.deliverables || []);
      } catch (err) {
        setError(err.message || 'Failed to load project details.');
      } finally {
        setIsLoading(false);
      }
    }

    if (id) {
      loadProject();
    }
  }, [id]);

  const handleAddSkill = (e) => {
    e?.preventDefault();
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleAddDeliverable = (e) => {
    e?.preventDefault();
    const trimmed = deliverableInput.trim();
    if (trimmed) {
      setDeliverables([...deliverables, trimmed]);
      setDeliverableInput('');
    }
  };

  const handleRemoveDeliverable = (indexToRemove) => {
    setDeliverables(deliverables.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || formData.title.trim().length < 3) {
      showToast({ type: 'error', message: 'Title must be at least 3 characters.' });
      return;
    }
    if (!formData.summary.trim() || formData.summary.trim().length < 10) {
      showToast({ type: 'error', message: 'Summary must be at least 10 characters.' });
      return;
    }
    if (!formData.description.trim() || formData.description.trim().length < 20) {
      showToast({ type: 'error', message: 'Description must be at least 20 characters.' });
      return;
    }
    if (Number(formData.maxBudget) < Number(formData.minBudget)) {
      showToast({ type: 'error', message: 'Maximum budget cannot be less than minimum budget.' });
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const payload = {
        ...formData,
        minBudget: Number(formData.minBudget),
        maxBudget: Number(formData.maxBudget),
        openings: Number(formData.openings) || 1,
        skills,
        deliverables,
      };

      await updateProject(id, payload);

      showToast({ type: 'success', message: 'Project listing updated successfully.' });
      navigate(`/projects/${id}`);
    } catch (err) {
      setError(err.message || 'Failed to update project.');
      showToast({ type: 'error', message: err.message || 'Failed to save changes.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="business" title="Edit Project">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Edit Project Listing
            </h1>
            <p className="text-sm text-slate-500">
              Current Status: <strong className="text-slate-800">{currentStatus}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to={`/projects/${id}`}>
              <Button variant="outline" size="sm">View Listing</Button>
            </Link>
            <Link to="/business/projects">
              <Button variant="outline" size="sm">Back to My Projects</Button>
            </Link>
          </div>
        </div>

        {error && <ErrorMessage message={error} />}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Basic Information */}
            <Card title="1. Basic Information">
              <div className="space-y-4">
                <FormField label="Project Title" required>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Project Category" required>
                    <Select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      options={CATEGORY_OPTIONS}
                    />
                  </FormField>

                  <FormField label="Experience Level Required" required>
                    <Select
                      value={formData.experienceLevel}
                      onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                      options={EXPERIENCE_OPTIONS}
                    />
                  </FormField>
                </div>

                <FormField label="Short Summary" required>
                  <Input
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    required
                  />
                </FormField>
              </div>
            </Card>

            {/* Section 2: Detailed Description */}
            <Card title="2. Project Description">
              <FormField label="Detailed Scope & Requirements" required>
                <Textarea
                  rows={6}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </FormField>
            </Card>

            {/* Section 3: Required Skills */}
            <Card title="3. Required Skills & Technologies">
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add skill tag"
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={handleAddSkill}>
                    + Add Skill
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-blue-500 hover:text-blue-800 font-bold ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            {/* Section 4: Budget & Duration */}
            <Card title="4. Budget & Duration">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField label="Budget Type" required>
                    <Select
                      value={formData.budgetType}
                      onChange={(e) => setFormData({ ...formData, budgetType: e.target.value })}
                      options={BUDGET_TYPE_OPTIONS}
                    />
                  </FormField>

                  <FormField label="Minimum Budget (INR ₹)" required>
                    <Input
                      type="number"
                      min="0"
                      value={formData.minBudget}
                      onChange={(e) => setFormData({ ...formData, minBudget: e.target.value })}
                      required
                    />
                  </FormField>

                  <FormField label="Maximum Budget (INR ₹)" required>
                    <Input
                      type="number"
                      min="0"
                      value={formData.maxBudget}
                      onChange={(e) => setFormData({ ...formData, maxBudget: e.target.value })}
                      required
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Estimated Duration" required>
                    <Select
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      options={DURATION_OPTIONS}
                    />
                  </FormField>

                  <FormField label="Number of Openings" required>
                    <Input
                      type="number"
                      min="1"
                      max="50"
                      value={formData.openings}
                      onChange={(e) => setFormData({ ...formData, openings: e.target.value })}
                      required
                    />
                  </FormField>
                </div>
              </div>
            </Card>

            {/* Section 5: Timeline & Deadlines */}
            <Card title="5. Timeline & Deadlines">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Application Deadline" required>
                  <Input
                    type="date"
                    value={formData.applicationDeadline}
                    onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                    required
                  />
                </FormField>

                <FormField label="Expected Project Start Date">
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </FormField>
              </div>
            </Card>

            {/* Section 6: Work Mode & Location */}
            <Card title="6. Work Mode & Location">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Work Mode" required>
                  <Select
                    value={formData.workMode}
                    onChange={(e) => setFormData({ ...formData, workMode: e.target.value })}
                    options={WORK_MODE_OPTIONS}
                  />
                </FormField>

                <FormField label="Work Location / Timezone">
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </FormField>
              </div>
            </Card>

            {/* Section 7: Key Deliverables & Requirements */}
            <Card title="7. Key Deliverables & Additional Requirements">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Deliverables Checklist
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={deliverableInput}
                      onChange={(e) => setDeliverableInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddDeliverable();
                        }
                      }}
                      placeholder="Add deliverable"
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" size="sm" onClick={handleAddDeliverable}>
                      + Add
                    </Button>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    {deliverables.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 px-3 py-2 rounded-md text-slate-800"
                      >
                        <span>• {item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDeliverable(idx)}
                          className="text-red-500 hover:text-red-700 font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <FormField label="Additional Requirements">
                  <Textarea
                    rows={3}
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  />
                </FormField>
              </div>
            </Card>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 pb-8 border-t border-slate-200">
              <Link to="/business/projects">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
