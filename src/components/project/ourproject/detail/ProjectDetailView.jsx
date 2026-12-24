import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProjectHeader from './ProjectHeader';
import PreviewGallery from './PreviewGallery';
import ContributorsSection from './ContributorsSection';

const ProjectDetailView = ({
  variant = 'public',
  loading,
  error,
  project,
  statusMeta,
  backPath = '/project',
  onRetry,
}) => {
  const navigate = useNavigate();
  const isPrivate = variant === 'private';

  if (loading) {
    if (isPrivate) {
      return (
        <div className="mt-4 space-y-4">
          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 h-20 animate-pulse" />
          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 h-64 animate-pulse" />
          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 h-48 animate-pulse" />
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:[grid-template-columns:320px_1fr] gap-5 items-stretch">
        <div className="flex justify-center lg:justify-start">
          <div className="bg-brand-fill border border-brand-stroke rounded-3xl p-4 shadow-2xl max-w-[320px] w-full h-[480px] skeleton-base skeleton-shimmer">
            <div className="w-full aspect-video rounded-2xl" />
          </div>
        </div>

        <div className="flex flex-col gap-4 h-full">
          <div className="bg-brand-fill border border-brand-stroke rounded-3xl p-8 skeleton-base skeleton-shimmer h-40" />
          <div className="bg-brand-fill border border-brand-stroke rounded-3xl p-8 skeleton-base skeleton-shimmer h-32" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${isPrivate ? 'mt-4' : 'mb-5'} rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3`}>
        <p className="text-red-200 text-sm sm:text-base">{error}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onRetry?.()}
            className={`inline-flex items-center justify-center px-4 py-2 text-sm font-medium ${isPrivate ? 'text-white' : 'text-pure-white'} bg-red-500 hover:bg-red-600 rounded-lg transition-colors`}
          >
            {isPrivate ? 'Coba Lagi' : 'Retry'}
          </button>
          <button
            type="button"
            onClick={() => navigate(backPath)}
            className={`inline-flex items-center justify-center px-4 py-2 text-sm font-medium ${isPrivate ? 'text-white' : 'text-pure-white'} rounded-lg transition-colors ${
              isPrivate ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-600 hover:bg-gray-700'
            }`}
          >
            {isPrivate ? 'Kembali' : 'Back'}
          </button>
        </div>
      </div>
    );
  }

  if (!project) return null;

  if (isPrivate) {
    return (
      <div className="mt-4 space-y-8">
        <ProjectHeader
          title={project.title}
          status={project.status}
          creator={project.creator}
          statusMeta={statusMeta}
          backPath={backPath}
        />

        {project.preview && project.preview.length > 0 && (
          <PreviewGallery
            previews={project.preview}
            title={project.title}
            description={project.description}
            showTitleAndDescription={true}
            creator={project.creator}
          />
        )}

        {project.contributors && project.contributors.length > 0 && (
          <ContributorsSection contributors={project.contributors} />
        )}

        {(!project.preview || project.preview.length === 0) &&
          (!project.contributors || project.contributors.length === 0) && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <svg className="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0119 9.414V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-sm">Tidak ada konten tambahan untuk proyek ini</p>
            </div>
          )}
      </div>
    );
  }

  return (
    <div className="space-y-10 lg:space-y-12">
      <div>
        <ProjectHeader
          title={project?.title}
          status={project?.status}
          creator={project?.creator}
          statusMeta={statusMeta}
          backPath={backPath}
        />
      </div>

      {project?.preview && project.preview.length > 0 && (
        <div>
          <PreviewGallery
            previews={project.preview}
            title={project?.title}
            description={project?.description}
            showTitleAndDescription={true}
            creator={project?.creator}
          />
        </div>
      )}

      {project?.contributors && project.contributors.length > 0 && (
        <div>
          <ContributorsSection contributors={project.contributors} />
        </div>
      )}
    </div>
  );
};

export default ProjectDetailView;
