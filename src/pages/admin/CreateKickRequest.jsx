import React, { useCallback, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import useQueryPagination from '../../hooks/public/useQueryPagination';
import usePagedMembersData from '../../hooks/member/usePagedMembersData';
import { getAdminMembers } from '../../api/admin';
import useSelection from '../../hooks/admin/useSelectionKick';
import MemberFilters from '../../components/member/common/MemberFilters';
import KickMemberCard from '../../components/admin/kick-request/KickMemberCard';
import KickSelectionBar from '../../components/admin/kick-request/KickSelectionBar';
import KickRequestModal from '../../components/admin/kick-request/KickRequestModal';
import { useKickRequestModal } from '../../hooks/admin/useKickRequestModal';
import useKickRequestsData from '../../hooks/admin/useKickRequestsData';

export default function CreateKickRequest() {
    const [activeFilter, setActiveFilter] = useState('all');
    const [selectedGeneration, setSelectedGeneration] = useState(null);
    const [selectedPosition, setSelectedPosition] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [animationKey, setAnimationKey] = useState(0);
    const { currentPage, setPage, resetPage } = useQueryPagination();
    const itemsPerPage = 12;
    const { has, toggle, clear, count } = useSelection();
    const { requests: existingKickRequests, refetch: refetchKickRequests } = useKickRequestsData();

    const {
        isOpen: isKickModalOpen,
        reason,
        setReason,
        isSubmitting,
        error: kickError,
        targetMembers,
        openModal: openKickModal,
        closeModal: closeKickModal,
        submitKickRequest,
    } = useKickRequestModal({
        existingRequests: existingKickRequests,
        onSuccess: () => {
            clear();
            refetchKickRequests();
        },
    });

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

    const handleOpenKickModal = () => {
        const selectedList = users.filter((member) => has(member.hashed_id));
        if (selectedList.length === 0) return;
        openKickModal(selectedList);
    };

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
                                <KickMemberCard
                                    key={member.hashed_id}
                                    member={member}
                                    selected={has(member.hashed_id)}
                                    onToggle={() => toggle(member.hashed_id)}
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

            {count > 0 && (
                <KickSelectionBar
                    count={count}
                    onCancel={clear}
                    onConfirm={handleOpenKickModal}
                />
            )}

            <KickRequestModal
                isOpen={isKickModalOpen}
                onClose={closeKickModal}
                onConfirm={submitKickRequest}
                reason={reason}
                onReasonChange={setReason}
                count={targetMembers.length}
                isSubmitting={isSubmitting}
                error={kickError}
            />
        </>
    );
}