import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import FormField from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import useToast from '../../hooks/useToast';
import { getStudentProfile, updateStudentProfile } from '../../services/profile.service';

export default function EditStudentProfilePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    university: '',
    department: '',
    programme: '',
    admissionYear: '',
    graduationYear: '',
    bio: '',
    githubUrl: '',
    portfolioUrl: '',
    linkedinUrl: '',
  });

  const [skills, setSkills] = useState([]);
  const [newSkillInput, setNewSkillInput] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        setIsLoading(true);
        const data = await getStudentProfile();
        const user = data.user;
        const studentProfile = user.studentProfile || {};

        setFormData({
          name: user.name || '',
          email: user.email || '',
          university: studentProfile.university || '',
          department: studentProfile.department || '',
          programme: studentProfile.programme || '',
          admissionYear: studentProfile.admissionYear || '',
          graduationYear: studentProfile.graduationYear || '',
          bio: studentProfile.bio || '',
          githubUrl: studentProfile.githubUrl || '',
          portfolioUrl: studentProfile.portfolioUrl || '',
          linkedinUrl: studentProfile.linkedinUrl || '',
        });

        if (Array.isArray(studentProfile.skills)) {
          setSkills(studentProfile.skills);
        }
      } catch (err) {
        setError(err.message || 'Failed to load profile details.');
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = newSkillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await updateStudentProfile({
        name: formData.name,
        university: formData.university,
        department: formData.department,
        programme: formData.programme,
        admissionYear: formData.admissionYear ? Number(formData.admissionYear) : undefined,
        graduationYear: formData.graduationYear ? Number(formData.graduationYear) : undefined,
        bio: formData.bio,
        skills,
        githubUrl: formData.githubUrl,
        portfolioUrl: formData.portfolioUrl,
        linkedinUrl: formData.linkedinUrl,
      });

      showToast({
        type: 'success',
        message: 'Your student profile has been updated successfully.',
      });

      navigate('/student/profile');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      showToast({ type: 'error', message: err.message || 'Update failed.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="student" title="Edit Student Profile">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Edit Student Profile</h1>
            <p className="text-sm text-slate-500">Update your academic credentials, technical skills, and public links.</p>
          </div>
          <Link to="/student/profile">
            <Button variant="outline" size="sm">Cancel</Button>
          </Link>
        </div>

        {error && <ErrorMessage message={error} />}

        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <Card title="Basic Information">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Full Name" required>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Rohan Sharma"
                    required
                  />
                </FormField>
                <FormField label="University Email (Read-only)" helper="Email cannot be changed directly">
                  <Input
                    value={formData.email}
                    disabled
                    className="bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </FormField>
              </div>
            </Card>

            {/* Academic Information */}
            <Card title="Academic Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="University / Institution">
                  <Input
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    placeholder="e.g. Lovely Professional University"
                  />
                </FormField>
                <FormField label="Department / School">
                  <Input
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g. School of Computer Science"
                  />
                </FormField>
                <FormField label="Degree / Programme">
                  <Input
                    value={formData.programme}
                    onChange={(e) => setFormData({ ...formData, programme: e.target.value })}
                    placeholder="e.g. B.Tech Computer Science & Engineering"
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-2">
                  <FormField label="Admission Year">
                    <Input
                      type="number"
                      min="1990"
                      max="2099"
                      value={formData.admissionYear}
                      onChange={(e) => setFormData({ ...formData, admissionYear: e.target.value })}
                      placeholder="e.g. 2022"
                    />
                  </FormField>
                  <FormField label="Graduation Year">
                    <Input
                      type="number"
                      min="1990"
                      max="2099"
                      value={formData.graduationYear}
                      onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                      placeholder="e.g. 2026"
                    />
                  </FormField>
                </div>
              </div>
            </Card>

            {/* Biography */}
            <Card title="Short Biography">
              <FormField label="Bio" helper="Brief summary of your skills, background, and project interests (max 1000 characters).">
                <Textarea
                  rows={4}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Introduce yourself, your technical specialties, and the types of projects you are seeking..."
                  maxLength={1000}
                />
              </FormField>
            </Card>

            {/* Skills Management */}
            <Card title="Technical & Professional Skills">
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    placeholder="Type a skill (e.g. React, Node.js, Python, UI Design)"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill(e);
                      }
                    }}
                  />
                  <Button type="button" variant="secondary" onClick={handleAddSkill}>
                    Add Skill
                  </Button>
                </div>

                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {skills.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="hover:text-red-600 focus:outline-none"
                          title="Remove skill"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No skills added yet. Add at least one skill to boost your profile score.</p>
                )}
              </div>
            </Card>

            {/* External Links */}
            <Card title="Portfolio & Online Profiles">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="GitHub URL">
                  <Input
                    value={formData.githubUrl}
                    onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    placeholder="https://github.com/username"
                  />
                </FormField>
                <FormField label="LinkedIn URL">
                  <Input
                    value={formData.linkedinUrl}
                    onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                  />
                </FormField>
                <FormField label="Portfolio / Personal Site">
                  <Input
                    value={formData.portfolioUrl}
                    onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    placeholder="https://yourportfolio.com"
                  />
                </FormField>
              </div>
            </Card>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4">
              <Link to="/student/profile">
                <Button type="button" variant="outline">Cancel</Button>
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
