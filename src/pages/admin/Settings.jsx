import React from 'react';
import ApplicantRetentionCard from '../../components/admin/admin-settings/ApplicantRetentionCard';
import DefaultGenerationCard from '../../components/admin/admin-settings/DefaultGenerationCard';
import SettingsNote from '../../components/admin/admin-settings/SettingsNote';
import useAdminSettings from '../../hooks/admin/useAdminSettings';

export default function Settings() {
  const { retentionProps, generationProps } = useAdminSettings();

  return (
    <>
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ApplicantRetentionCard {...retentionProps} />
        <DefaultGenerationCard {...generationProps} />
      </section>

      <section className="mt-6">
        <SettingsNote />
      </section>
    </>
  );
}
