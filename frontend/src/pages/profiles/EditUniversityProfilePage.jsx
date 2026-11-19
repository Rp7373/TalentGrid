import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
import { getUniversityProfile, updateUniversityProfile } from '../../services/profile.service';

const INSTITUTION_TYPES = [
  { value: 'Central University', label: 'Central University' },
  { value: 'State University', label: 'State University' },
  { value: 'Private University', label: 'Private University' },
  { value: 'Deemed to be University', label: 'Deemed to be University' },
  { value: 'Institute of National Importance', label: 'Institute of National Importance (IIT/NIT/IIM)' },
  { value: 'Autonomous College', label: 'Autonomous College / Institution' },
];

export default function EditUniversityProfilePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    institutionName: '',
    institutionCode: '',
    institutionType: '',
    department: '',
    website: '',
    location: '',
    description: '',
  });

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const data = await getUniversityProfile();
        const user = data.user;
        const up = user.universityProfile || {};

        setFormData({
          name: user.name || '',
          email: user.email || '',
          institutionName: up.institutionName || '',
          institutionCode: up.institutionCode || '',
          institutionType: up.institutionType || '',
          department: up.department || '',
          website: up.website || '',
          location: up.location || '',
          description: up.description || '',
        });
      } catch (err) {
        setError(err.message || 'Failed to load institutional profile.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await updateUniversityProfile({
        name: formData.name,
        institutionName: formData.institutionName,
        institutionCode: formData.institutionCode,
        institutionType: formData.institutionType,
        department: formData.department,
        website: formData.website,
        location: formData.location,
        description: formData.description,
      });

      showToast({
        type: 'success',
        message: 'Institutional profile updated successfully.',
      });

      navigate('/university/profile');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      showToast({ type: 'error', message: err.message || 'Update failed.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="university" title="Edit University Profile">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Edit Institutional Profile</h1>
            <p className="text-sm text-slate-500">Update university information, administrative department, and official campus location.</p>
          </div>
          <Link to="/university/profile">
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
            <Card title="Institutional Identification">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Institution Name" required>
                  <Input
                    value={formData.institutionName}
                    onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                    placeholder="e.g. Lovely Professional University"
                    required
                  />
                </FormField>
                <FormField label="Institution Code (AISHE / UGC / University Code)">
                  <Input
                    value={formData.institutionCode}
                    onChange={(e) => setFormData({ ...formData, institutionCode: e.target.value })}
                    placeholder="e.g. LPU-PB-01"
                  />
                </FormField>
                <FormField label="Institution Category">
                  <Select
                    value={formData.institutionType}
                    onChange={(e) => setFormData({ ...formData, institutionType: e.target.value })}
                    options={[{ value: '', label: 'Select institution category' }, ...INSTITUTION_TYPES]}
                  />
                </FormField>
                <FormField label="Academic Department / Office">
                  <Input
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g. School of Computer Applications"
                  />
                </FormField>
                <FormField label="Campus Location">
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Phagwara, Punjab, India"
                  />
                </FormField>
                <FormField label="Official Website URL">
                  <Input
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://lpu.in"
                  />
                </FormField>
              </div>
            </Card>

            <Card title="Institution Overview & Verification Policies">
              <FormField label="Description" helper="Information regarding your academic accreditation and student verification guidelines (max 2000 characters).">
                <Textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your institution's departments, verification process, and collaboration opportunities..."
                  maxLength={2000}
                />
              </FormField>
            </Card>

            <Card title="Verification Officer Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Authorized Verifier / Faculty Name" required>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dr. Bilal Ahmed"
                    required
                  />
                </FormField>
                <FormField label="Institutional Email (Read-only)">
                  <Input
                    value={formData.email}
                    disabled
                    className="bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </FormField>
              </div>
            </Card>

            <div className="flex items-center justify-end gap-3 pt-4">
              <Link to="/university/profile">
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
