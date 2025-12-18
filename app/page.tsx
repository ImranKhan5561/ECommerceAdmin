import DashboardStats from '@/components/DashboardStats';

export default function Home() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <DashboardStats />
    </div>
  );
}