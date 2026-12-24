import React, { useCallback, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import MemberFilters from '../../components/member/common/MemberFilters';
import MemberSettingsMemberCard from '../../components/admin/member-settings/MemberSettingsMemberCard';
import MemberSettingsModal from '../../components/admin/member-settings/MemberSettingsModal';
import Pagination from '../../components/ui/Pagination';
import useQueryPagination from '../../hooks/public/useQueryPagination';
import usePagedMembersData from '../../hooks/member/usePagedMembersData';
import { getAdminMembers } from '../../api/admin';
import { useMemberSettingsUpdate } from '../../hooks/admin/useMemberSettingsUpdate';

export default function MemberSettings() {
    const [activeMember, setActiveMember] = useState(null);
    const [formState, setFormState] = useState({ position: '', role: '', generation: '' });
    const [activeFilter, setActiveFilter] = useState('all');
    const [selectedGeneration, setSelectedGeneration] = useState(null);
    const [selectedPosition, setSelectedPosition] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [animationKey, setAnimationKey] = useState(0);
    const { currentPage, setPage, resetPage } = useQueryPagination();
    const itemsPerPage = 12;

    const {
        users,
        totalCount,
        loading,
        isTransitioning,
        error,
        generations,
    } = usePagedMembersData({
        fetchPage: (params, init) => getAdminMembers(params, init),
        currentPage,
        activeFilter,
        selectedGeneration,
        selectedPosition,
        searchTerm,
        itemsPerPage,
    });
    const { isSaving, saveMemberChanges } = useMemberSettingsUpdate({
        onSuccess: ({ member }) => {
            if (!member?.hashed_id) return;

            setActiveMember(null);
        },
    });

    const handleApplyFilters = useCallback(({
        activeFilter: nextActive,
        selectedGeneration: nextGen,
        positionValue,
        searchTerm: nextSearch,
        skipAnimation = false,
    }) => {
        if (!skipAnimation) setAnimationKey((prev) => prev + 1);
        setActiveFilter(nextActive);
        setSelectedGeneration(nextGen ?? null);
        setSelectedPosition(positionValue ?? null);
        setSearchTerm(nextSearch ?? '');
        resetPage();
    }, [resetPage]);

    const handleOpenEdit = (member) => {
        setActiveMember(member);
        setFormState({
            position: member?.position || '',
            role: member?.role || member?.division || '',
            generation:
                member?.generation !== undefined && member?.generation !== null ? String(member.generation) : '',
        });
    };

    const handleCloseModal = () => {
        setActiveMember(null);
    };

    const handleChange = (field, value) => {
        setFormState((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        if (!activeMember) return;
        try {
            await saveMemberChanges({ member: activeMember, formState });
        } catch {
            // Error handling is managed inside the hook; keep modal open on failure
        }
    };

    const handleMemberPatched = useCallback((memberHashedId, patch) => {
        if (!memberHashedId || !patch) return;

        setActiveMember((prev) => (prev?.hashed_id === memberHashedId ? { ...prev, ...patch } : prev));
    }, []);

    const visibleUsers = users;
    const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));

    return (
        <>
            <section className="mt-6">
                <MemberFilters
                    activeFilter={activeFilter}
                    selectedGeneration={selectedGeneration}
                    generations={generations}
                    searchTerm={searchTerm}
                    onApply={handleApplyFilters}
                />
            </section>

            <section className="mt-6">
                {loading && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-muted-gray">
                        Loading members...
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-2xl border border-filter-red-border bg-filter-red-bg/20 p-6 text-filter-red-border">
                        {error}
                    </div>
                )}

                {!error && visibleUsers.length === 0 && <EmptyState />}

                {!error && visibleUsers.length > 0 && (
                    <div key={animationKey} className={`${isTransitioning ? 'opacity-75 pointer-events-none transition-opacity duration-300' : ''}`}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {visibleUsers.map((member) => (
                                <MemberSettingsMemberCard
                                    key={member.hashed_id}
                                    member={member}
                                    onEdit={() => handleOpenEdit(member)}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {!error && totalPages > 1 && (
                    <div className="max-w-5xl mx-auto px-6 mt-6">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setPage}
                        />
                    </div>
                )}
            </section>

            <MemberSettingsModal
                isOpen={Boolean(activeMember)}
                member={activeMember}
                formState={formState}
                onChange={handleChange}
                onClose={handleCloseModal}
                onSave={handleSave}
                isSaving={isSaving}
                onMemberPatched={handleMemberPatched}
            />
        </>
    );
}
