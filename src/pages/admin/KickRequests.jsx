import React from 'react';
import KickRequestCard from '../../components/admin/kick-request/ListKickRequest/KickRequestCard';
import KickRequestHero from '../../components/admin/kick-request/ListKickRequest/KickRequestHero';
import useKickRequestsData from '../../hooks/admin/useKickRequestsData';

export default function KickRequests() {
    const { requests, loading, error, refetch } = useKickRequestsData();

    return (
        <>
            <div className="mt-6">
                <KickRequestHero />
            </div>

            <section className="mt-6 space-y-4">
                {!loading && !error && requests.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                        {requests.map((request) => (
                            <KickRequestCard key={request.hashed_id} request={request} onApproved={refetch} />
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}
