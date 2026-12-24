import usePagedData from '../project/usePagedData';
import { sortMembers } from '../../utils/members';

export default function usePagedMembersData({
    fetchPage,
    currentPage,
    activeFilter,
    selectedGeneration,
    selectedPosition,
    searchTerm,
    itemsPerPage = 12,
}) {
    const buildGenerationList = (list) => ([...new Set(
        list
            .filter(user => user.position !== 'Mentor')
            .map(user => user.generation)
    )].sort((a, b) => b - a));

    const normalizeGenerationList = (list) => {
        if (!Array.isArray(list) || list.length === 0) return [];
        const values = list
            .map((item) => (typeof item === 'number' ? item : item?.value))
            .filter((value) => typeof value === 'number');
        return [...new Set(values)].sort((a, b) => b - a);
    };

    const getParams = (page) => {
        const params = { page, limit: itemsPerPage };

        if (activeFilter === 'mentor') {
            params.position = 'Mentor';
        } else if (activeFilter === 'generation' && selectedGeneration !== null) {
            params.generation = selectedGeneration;
        } else if (activeFilter?.startsWith('position:')) {
            params.position = selectedPosition || activeFilter.split(':')[1];
        }

        const q = typeof searchTerm === 'string' ? searchTerm.trim() : '';
        if (q) params.search = q;

        return params;
    };

    const applyClientSearchFilter = (list) => {
        if (!searchTerm || typeof searchTerm !== 'string' || searchTerm.trim().length === 0) return list;
        const q = searchTerm.trim().toLowerCase();
        const nameMatch = (user) => {
            const parts = [
                user.name,
                user.fullname,
                user.full_name,
                user.first_name,
                user.last_name,
                user.displayName,
                user.display_name,
                user.username,
            ];
            const hay = parts.filter(Boolean).join(' ').toLowerCase();
            return hay.includes(q);
        };
        return list.filter(nameMatch);
    };

    const {
        items: users,
        totalCount,
        loading,
        isTransitioning,
        error,
        extra: generations,
        refetch,
    } = usePagedData({
        fetchPage,
        currentPage,
        itemsPerPage,
        cacheKeyParts: [activeFilter, selectedGeneration, selectedPosition, searchTerm, itemsPerPage],
        getParams,
        mapItem: (user) => user,
        transformResponse: ({ response, mapped, previousExtra, isPrefetch }) => {
            const filtered = applyClientSearchFilter(mapped);
            const sorted = sortMembers(filtered);

            const count = isPrefetch
                ? (typeof response?.count === 'number' ? response.count : filtered.length)
                : (searchTerm.trim()
                    ? filtered.length
                    : (typeof response?.count === 'number' ? response.count : filtered.length));

            const generationList = response?.generations ?? response?.meta?.generations ?? null;
            let extra;
            if (Array.isArray(generationList) && generationList.length) {
                const normalized = normalizeGenerationList(generationList);
                extra = normalized.length ? normalized : generationList;
            } else if (Array.isArray(previousExtra) && previousExtra.length) {
                extra = previousExtra;
            } else {
                extra = buildGenerationList(sorted);
            }

            return { items: sorted, count, extra };
        },
        initialExtra: [],
        debounceMs: 0,
        useAbort: true,
        inFlightDedupe: true,
        shouldShowInitialLoading: ({ itemsCount, cacheSize }) => itemsCount === 0 && cacheSize === 0,
        errorMessage: 'Failed to load members data',
    });

    return {
        users,
        totalCount,
        loading,
        isTransitioning,
        error,
        generations,
        refetch,
    };
}
