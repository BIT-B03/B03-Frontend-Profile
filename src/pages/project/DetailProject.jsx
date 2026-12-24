import '../../styles/index.css';
import React from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import BackgroundLayout from '../../components/layout/GuestMemberBackground';
import ProjectDetailView from '../../components/project/ourproject/detail/ProjectDetailView';
import useProjectDetail from '../../hooks/project/useProjectDetail';
import { getProjectPublicData } from '../../api/project';

function DetailProject() {
    const navItems = [
        { label: 'Home', href: '/' },
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
        { label: 'People', href: '/people' },
        { label: 'Project', href: '/project' }
    ];

    const { projectHashedId } = useParams();
    const { projectData, statusMeta, loading, error, refetch } = useProjectDetail({
        projectHashedId,
        fetchProject: getProjectPublicData,
        errorMessage: 'Failed to load project data',
        statusFallbackToProject: true,
    });

    return (
        <BackgroundLayout>
            <Navbar navItems={navItems} />

            <main className="pt-20 sm:pt-24 lg:pt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                <ProjectDetailView
                    variant="public"
                    loading={loading}
                    error={error}
                    project={projectData}
                    statusMeta={statusMeta}
                    backPath="/project"
                    onRetry={refetch}
                />
            </main>
        </BackgroundLayout>
    );
}

export default DetailProject;
