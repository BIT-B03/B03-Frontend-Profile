import usePagedData from './project/usePagedData';
import { getProjectStatusMeta } from '../utils/projectStatus';

export default function usePagedProjectsData({
    fetchPage,
    currentPage,
    activeFilter,
    searchTerm,
    itemsPerPage = 12,
    apiBase = '/api/projectPublic',
}) {
    const mapProject = (project, idx) => {
        const statusMeta = getProjectStatusMeta(project?.status);
        const contributors = Array.isArray(project?.contributors) ? project.contributors : [];
        const creator = project?.creator || null;

        return {
            id: project?.id || idx,
            id_hash: project?.hashed_id || project?.id_hash || '',
            title: project?.title || project?.name || 'Untitled',
            description: project?.short_description || project?.description || '',
            status: statusMeta.label,
            statusTone: statusMeta.tone,
            thumbnail_url: project?.thumbnail || project?.thumbnail_url || '',
            creator,
            contributors,
            team_members: contributors.length + (creator ? 1 : 0),
            apiBase,
        };
    };

    const getParams = (page) => {
        const params = { page, limit: itemsPerPage };

        if (activeFilter === 'progress') {
            params.status = 'on_progress';
        } else if (activeFilter === 'complete') {
            params.status = 'completed';
        }

        if (searchTerm) params.search = searchTerm;

        return params;
    };

    const safeFetch = async (params, init) => {
        try {
            return await fetchPage(params, init);
        } catch (err) {
            if (err?.response?.status === 404) {
                return { data: [], meta: { total: 0 } };
            }
            throw err;
        }
    };

    const {
        items: projects,
        totalCount,
        loading,
        isTransitioning,
        error,
        refetch,
    } = usePagedData({
        fetchPage: safeFetch,
        currentPage,
        itemsPerPage,
        cacheKeyParts: [activeFilter, searchTerm, itemsPerPage],
        getParams,
        mapItem: mapProject,
        transformResponse: ({ response, mapped }) => ({
            items: mapped,
            count: response?.meta?.total ?? response?.count ?? mapped.length,
            extra: null,
        }),
        debounceMs: 50,
        useAbort: false,
        inFlightDedupe: false,
        shouldShowInitialLoading: ({ itemsCount }) => itemsCount === 0,
        errorMessage: 'Gagal memuat data proyek',
    });

    return {
        projects,
        totalCount,
        loading,
        isTransitioning,
        error,
        refetch,
    };
}
