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
import { getBusinessProfile, updateBusinessProfile } from '../../services/profile.service';

const COMPANY_SIZE_OPTIONS = [
  { value: '1-10', label: '1–10 employees (Startup / Boutique)' },
  { value: '11-50', label: '11–50 employees (Small Business)' },
  { value: '51-200', label: '51–200 employees (Mid-sized)' },
  { value: '201-500', label: '201–500 employees (Growing Enterprise)' },
  { value: '500+', label: '500+ employees (Large Enterprise)' },
];

export default function EditBusinessProfilePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    companyName: '',
    industry: '',
    companySize: '',
    website: '',
    description: '',
    location: '',
  });

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const data = await getBusinessProfile();
        const user = data.user;
        const bp = user.businessProfile || {};

        setFormData({
          name: user.name || '',
          email: user.email || '',
          companyName: bp.companyName || '',
          industry: bp.industry || '',
          companySize: bp.companySize || '',
          website: bp.website || '',
          description: bp.description || '',
          location: bp.location || '',
        });
      } catch (err) {
        setError(err.message || 'Failed to load organization profile.');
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
      await updateBusinessProfile({
        name: formData.name,
        companyName: formData.companyName,
        industry: formData.industry,
        companySize: formData.companySize,
        website: formData.website,
        description: formData.description,
        location: formData.location,
      });

      showToast({
        type: 'success',
        message: 'Organization profile updated successfully.',
      });

      navigate('/business/profile');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      showToast({ type: 'error', message: err.message || 'Update failed.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="business" title="Edit Organization Profile">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Edit Organization Profile</h1>
            <p className="text-sm text-slate-500">Update company identity, representative information, and online presence.</p>
          </div>
          <Link to="/business/profile">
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
            <Card title="Organization Identity">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Company / Organization Name" required>
                  <Input
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. NextGen Digital Labs"
                    required
                  />
                </FormField>
                <FormField label="Industry Sector" required>
                  <Input
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    placeholder="e.g. FinTech, Healthcare, EdTech, SaaS"
                    required
                  />
                </FormField>
                <FormField label="Company Size">
                  <Select
                    value={formData.companySize}
                    onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                    options={[{ value: '', label: 'Select company size' }, ...COMPANY_SIZE_OPTIONS]}
                  />
                </FormField>
                <FormField label="Headquarters / Location">
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Bengaluru, Karnataka, India"
                  />
                </FormField>
                <div className="sm:col-span-2">
                  <FormField label="Official Website URL">
                    <Input
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      placeholder="https://company.com"
                    />
                  </FormField>
                </div>
              </div>
            </Card>

            <Card title="Company Description">
              <FormField label="About Your Business" helper="Describe your organization, mission, and the type of work you outsource (max 2000 characters).">
                <Textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell talented students and freelancers about your company culture and project standards..."
                  maxLength={2000}
                />
              </FormField>
            </Card>

            <Card title="Representative Information">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Primary Contact Person" required>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Pooja Verma"
                    required
                  />
                </FormField>
                <FormField label="Official Work Email (Read-only)">
                  <Input
                    value={formData.email}
                    disabled
                    className="bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </FormField>
              </div>
            </Card>

            <div className="flex items-center justify-end gap-3 pt-4">
              <Link to="/business/profile">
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
