import Card from './Card';

export default function StatsCard({
  title,
  value,
  description,
  icon = null,
  trend = null, // e.g. "+12% this week"
  trendType = 'neutral', // 'positive' | 'negative' | 'neutral'
  className = '',
}) {
  const trendColors = {
    positive: 'text-green-600',
    negative: 'text-red-600',
    neutral: 'text-slate-500',
  };

  return (
    <Card padding="md" className={`flex flex-col justify-between ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        {icon && (
          <div className="w-8 h-8 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-semibold">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2">
        <div className="text-2xl sm:text-3xl font-bold text-slate-800">
          {value}
        </div>
        {(description || trend) && (
          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            {trend && (
              <span className={`font-semibold ${trendColors[trendType] || trendColors.neutral}`}>
                {trend}
              </span>
            )}
            {description && <span>{description}</span>}
          </div>
        )}
      </div>
    </Card>
  );
}
