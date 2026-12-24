import React from 'react';
import useDashboardData from '../../hooks/dashboard/useDashboardData';
import StatisticCard from '../../components/dashboard/StatisticCard';
import StatistikChart from '../../components/dashboard/StatistikChart';
import RecentProject from '../../components/dashboard/RecentProject';
import DashboardLoading from '../../components/dashboard/DashboardLoading';
import DashboardNoContent from '../../components/dashboard/DashboardNoContent';


export default function Dashboard() {
  const { loading, stats } = useDashboardData();

  return (
    <>
      {loading ? (
        <DashboardLoading />
      ) : stats ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StatisticCard
              title="Project"
              subtitle="Progress project"
              stats={stats.projects}
              variant="blue"
            />
            <StatisticCard
              title="Contributors Progress"
              subtitle="Progress kontribusi"
              stats={stats.contributors}
              variant="yellow"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="order-2 lg:order-1 lg:col-span-2">
              <RecentProject projects={stats.recent_projects} />
            </div>
            <div className="order-1 lg:order-2">
              <StatistikChart overall={stats.overall} />
            </div>
          </div>
        </div>
      ) : (
        <DashboardNoContent />
      )}
    </>
  );
}
