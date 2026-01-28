import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { Header, Footer } from '@/components/common';
import { entryApi } from '@/api/entry';
import type { CreateEntryData } from '@/api/entry';

export default function EntryEdit() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<CreateEntryData & { editSummary?: string }>({
    title: '',
    categoryId: 0,
  });

  useEffect(() => {
    loadEntry();
  }, [id]);

  const loadEntry = async () => {
    if (!id) return;
    
    try {
      const response = await entryApi.getEntry(Number(id));
      if (response.code === 0) {
        const entry = response.data;
        setFormData({
          title: entry.title,
          aliases: entry.aliases,
          summary: entry.summary,
          solarTermId: entry.solarTerm?.id,
          lunarDate: entry.lunarDate,
          duration: entry.duration,
          frequency: entry.frequency,
          provinceId: entry.region?.provinceId,
          cityId: entry.region?.cityId,
          countyId: entry.region?.countyId,
          townId: entry.region?.townId,
          categoryId: entry.category?.id || 0,
          subCategoryId: entry.subCategory?.id,
          description: entry.description,
          process: entry.process,
          culturalMeaning: entry.culturalMeaning,
          historicalOrigin: entry.historicalOrigin,
          relatedLegends: entry.relatedLegends,
          taboos: entry.taboos,
          sources: entry.sources,
          heritageStatus: entry.heritageStatus,
          lastHeldYear: entry.lastHeldYear,
          participantScale: entry.participantScale,
          protectionLevel: entry.protectionLevel,
        });
      }
    } catch (error) {
      console.error('Failed to load entry:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    if (!id) return;
    
    setSaving(true);
    try {
      const response = await entryApi.updateEntry(Number(id), formData);
      if (response.code === 0) {
        alert(t('entry.updateSuccess'));
        navigate(`/entry/${id}`);
      }
    } catch (error) {
      console.error('Failed to update entry:', error);
      alert(t('entry.updateFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-secondary)]">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-8">
            {t('entry.editEntry')}
          </h1>

          <div className="card p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                {t('entry.title')} *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className="w-full px-4 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                {t('entry.summary')}
              </label>
              <textarea
                value={formData.summary || ''}
                onChange={(e) => handleChange('summary', e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                {t('entry.description')}
              </label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={6}
                className="w-full px-4 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                {t('entry.culturalMeaning')}
              </label>
              <textarea
                value={formData.culturalMeaning || ''}
                onChange={(e) => handleChange('culturalMeaning', e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                编辑说明 <span style={{ color: 'var(--brand-primary)' }}>*</span>
              </label>
              <input
                type="text"
                value={formData.editSummary || ''}
                onChange={(e) => handleChange('editSummary', e.target.value)}
                className="w-full px-4 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
                placeholder="简要说明本次编辑的内容（必填）"
                style={{
                  borderColor: !formData.editSummary ? 'var(--brand-primary)' : undefined
                }}
              />
              {!formData.editSummary && (
                <p style={{ fontSize: '0.75rem', color: 'var(--brand-primary)', marginTop: '4px' }}>
                  请填写编辑说明后才能保存
                </p>
              )}
            </div>

            <div className="flex justify-end space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="btn btn-secondary"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleSubmit}
                disabled={saving || !formData.editSummary}
                className="btn btn-primary"
              >
                {saving ? t('common.loading') : t('common.save')}
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
