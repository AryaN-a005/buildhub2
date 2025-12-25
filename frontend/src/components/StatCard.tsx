import Card from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  trend: string;
}

export function StatCard({ label, value, trend }: StatCardProps) {
  return (
    <Card>
      <div className="p-6">
        <p className="text-sm text-gray-400 mb-2">{label}</p>
        <p className="text-3xl font-bold text-white mb-2">{value}</p>
        <p className="text-xs text-green-400">📈 {trend}</p>
      </div>
    </Card>
  );
}
