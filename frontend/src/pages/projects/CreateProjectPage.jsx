import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Select from '../../components/common/Select';
import FormField from '../../components/common/FormField';
import ErrorMessage from '../../components/common/ErrorMessage';
import useToast from '../../hooks/useToast';
import { createProject } from '../../services/project.service';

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

export default function CreateProjectPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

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

  // Skills Tag Input
  const [skills, setSkills] = useState(['React', 'Node.js']);
  const [skillInput, setSkillInput] = useState('');

  // Deliverables List
  const [deliverables, setDeliverables] = useState([
    'Responsive frontend interface',
    'REST API backend integration',
  ]);
  const [deliverableInput, setDeliverableInput] = useState('');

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

  const validateForm = (isPublishing) => {
    if (!formData.title.trim() || formData.title.trim().length < 3) {
      showToast({ type: 'error', message: 'Project title must be at least 3 characters.' });
      return false;
    }
    if (!formData.summary.trim() || formData.summary.trim().length < 10) {
      showToast({ type: 'error', message: 'Short summary must be at least 10 characters.' });
      return false;
    }
    if (!formData.description.trim() || formData.description.trim().length < 20) {
      showToast({ type: 'error', message: 'Description must be at least 20 characters.' });
      return false;
    }
    if (!formData.minBudget || Number(formData.minBudget) < 0) {
      showToast({ type: 'error', message: 'Please provide a valid minimum budget.' });
      return false;
    }
    if (!formData.maxBudget || Number(formData.maxBudget) < Number(formData.minBudget)) {
      showToast({ type: 'error', message: 'Maximum budget cannot be less than minimum budget.' });
      return false;
    }
    if (!formData.applicationDeadline) {
      showToast({ type: 'error', message: 'Application deadline is required.' });
      return false;
    }

    if (isPublishing) {
      const deadline = new Date(formData.applicationDeadline);
      if (deadline <= new Date()) {
        showToast({ type: 'error', message: 'Application deadline must be a future date to publish.' });
        return false;
      }
      if (skills.length === 0) {
        showToast({ type: 'error', message: 'At least one required skill must be added before publishing.' });
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (targetStatus) => {
    const isPublishing = targetStatus === 'Open';
    if (!validateForm(isPublishing)) return;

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
        status: targetStatus,
      };

      const res = await createProject(payload);

      showToast({
        type: 'success',
        message:
          targetStatus === 'Open'
            ? 'Project listing published to the marketplace!'
            : 'Project successfully saved to drafts.',
      });

      navigate(targetStatus === 'Open' ? `/projects/${res.project._id}` : '/business/projects');
    } catch (err) {
      setError(err.message || 'Failed to create project listing.');
      showToast({ type: 'error', message: err.message || 'Failed to save project.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="business" title="Post a Project">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Post a New Project Listing
            </h1>
            <p className="text-sm text-slate-500">
              Define project scope, skills, and budget to connect with verified university talent.
            </p>
          </div>
          <Link to="/business/projects">
            <Button variant="outline" size="sm">Back to My Projects</Button>
          </Link>
        </div>

        {error && <ErrorMessage message={error} />}

        <div className="space-y-6">
          {/* Section 1: Basic Information */}
          <Card title="1. Basic Information">
            <div className="space-y-4">
              <FormField label="Project Title" required helper="A clear, professional title for your project.">
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Full-Stack E-Commerce Portal with Next.js & Stripe"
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

              <FormField label="Short Summary" required helper="Brief 1-2 sentence overview visible on marketplace cards (10-300 characters).">
                <Input
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="e.g. Build an administrative dashboard and payment checkout workflow for our SaaS application."
                  required
                />
              </FormField>
            </div>
          </Card>

          {/* Section 2: Detailed Project Description */}
          <Card title="2. Project Description">
            <FormField label="Detailed Scope & Requirements" required helper="Describe objectives, architecture, technologies, and milestones.">
              <Textarea
                rows={6}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detail the full scope of work, technical specifications, user personas, and expectations..."
                required
              />
            </FormField>
          </Card>

          {/* Section 3: Required Skills */}
          <Card title="3. Required Skills & Technologies">
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Specify languages, libraries, and frameworks candidates should possess.
              </p>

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
                  placeholder="Add skill (e.g. Python, Docker, Tailwind CSS)"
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

          {/* Section 4: Budget and Duration */}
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
                    placeholder="e.g. 15000"
                    required
                  />
                </FormField>

                <FormField label="Maximum Budget (INR ₹)" required>
                  <Input
                    type="number"
                    min="0"
                    value={formData.maxBudget}
                    onChange={(e) => setFormData({ ...formData, maxBudget: e.target.value })}
                    placeholder="e.g. 25000"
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

          {/* Section 5: Timeline and Deadline */}
          <Card title="5. Timeline & Deadlines">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Application Deadline" required helper="Final date for candidates to apply.">
                <Input
                  type="date"
                  value={formData.applicationDeadline}
                  onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Expected Project Start Date" helper="Target kickoff date for selected candidates.">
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

              <FormField label="Work Location / Timezone" helper="e.g. Remote (IST) or Bengaluru Campus">
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Remote (IST)"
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
                    placeholder="Add expected deliverable item..."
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

              <FormField label="Additional Requirements (Optional)" helper="Special prerequisites, student batch preferences, or NDA terms.">
                <Textarea
                  rows={3}
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="e.g. Must sign NDA prior to repository access. Weekly status calls on Fridays."
                />
              </FormField>
            </div>
          </Card>

          {/* Actions Bar */}
          <div className="flex items-center justify-between pt-4 pb-8 border-t border-slate-200">
            <Link to="/business/projects">
              <Button variant="outline">Cancel</Button>
            </Link>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit('Draft')}
                isLoading={isSubmitting}
              >
                Save as Draft
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => handleSubmit('Open')}
                isLoading={isSubmitting}
                className="font-bold bg-blue-600 hover:bg-blue-700"
              >
                🚀 Publish to Marketplace
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
