import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { GovernanceStanding, LifecycleStage } from '../types/governance';

interface StandingIndicatorProps {
  standing: GovernanceStanding;
}

export function StandingIndicator({ standing }: StandingIndicatorProps) {
  if (standing === 'Nominal') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
        <span>Nominal</span>
      </span>
    );
  }

  if (standing === 'Review Due') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" aria-hidden="true" />
        <span>Review Due</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-red-600" aria-hidden="true" />
      <span>Gate Blocked</span>
    </span>
  );
}

interface StageLabelProps {
  stage: LifecycleStage;
}

export function StageLabel({ stage }: StageLabelProps) {
  const colorClass =
    stage === 'Production'
      ? 'text-slate-900 font-semibold'
      : stage === 'Beta / Pilot'
        ? 'text-blue-700 font-medium'
        : stage === 'Alpha / Build'
          ? 'text-slate-700 font-medium'
          : stage === 'Cancelled / Archived'
            ? 'text-red-700 font-medium'
            : stage === 'Seed / Charter'
              ? 'text-slate-500 font-medium'
              : 'text-slate-600 font-medium';

  return <span className={`text-xs whitespace-nowrap ${colorClass}`}>{stage}</span>;
}
