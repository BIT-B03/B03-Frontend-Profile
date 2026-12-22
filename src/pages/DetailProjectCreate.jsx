import React from 'react';
import { useParams } from 'react-router-dom';
import ProjectDetailView from '../components/ourproject/detail/ProjectDetailView';
import useProjectDetail from '../hooks/project/useProjectDetail';
import { getProjectDetail } from '../api/project';

export default function DetailProjectCreate() {
    const { projectHashedId } = useParams();
    const { projectData, statusMeta, loading, error, refetch } = useProjectDetail({
        projectHashedId,
        fetchProject: getProjectDetail,
        errorMessage: 'Gagal memuat data proyek',
        redirectOnUnauthorized: true,
        requireToken: true,
        normalizeThumbnail: true,
    });

    return (
        <ProjectDetailView
            variant="private"
            loading={loading}
            error={error}
            project={projectData}
            statusMeta={statusMeta}
            backPath="/create-project"
            onRetry={refetch}
        />
    );
}
