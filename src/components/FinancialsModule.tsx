import { Download, Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { EXPENSE_CATEGORIES, SALE_CATEGORIES } from '../data/rolleroPortfolio';
import {
  FinancialCategory,
  FinancialEntry,
  FinancialEntryType,
  PartnerName,
  PortfolioEntity,
} from '../types/governance';
import { StageLabel } from './StatusText';

interface FinancialsModuleProps {
  entities: PortfolioEntity[];
  entries: FinancialEntry[];
  activePartner: PartnerName;
  onRecordEntry: (params: {
    entityId: string;
    type: FinancialEntryType;
    category: FinancialCategory;
    period: string;
    amountUsd: number;
    description: string;
  }) => Promise<void>;
  onDeleteEntry: (entry: FinancialEntry) => Promise<void>;
  onExportStatementCsv: (
    filename: string,
    headers: string[],
    rows: string[][]
  ) => void;
  onInspectEntity: (entityId: string) => void;
}

type StatementView = 'income-statement' | 'cashflow-budget';

function formatCurrency(value: number): string {
  const abs = Math.abs(Math.round(value)).toLocaleString();
  return value < 0 ? `-$${abs}` : `$${abs}`;
}

function formatPct(part: number, total: number): string {
  if (total <= 0) return '0.0%';
  return `${((part / total) * 100).toFixed(1)}%`;
}

export function FinancialsModule({
  entities,
  entries,
  activePartner,
  onRecordEntry,
  onDeleteEntry,
  onExportStatementCsv,
  onInspectEntity,
}: FinancialsModuleProps) {
  const launchedEntities = useMemo(
    () =>
      entities.filter(
        (e) => e.stage === 'Production' || e.stage === 'Maintenance'
      ),
    [entities]
  );

  const periods = useMemo(() => {
    const set = new Set<string>();
    for (const item of entries) {
      set.add(item.period);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const [selectedEntityId, setSelectedEntityId] = useState<string>('ALL');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL');
  const [statementView, setStatementView] =
    useState<StatementView>('income-statement');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [formEntityId, setFormEntityId] = useState<string>(
    launchedEntities[0]?.id ?? 'ENT-001'
  );
  const [formType, setFormType] = useState<FinancialEntryType>('Sale');
  const [formCategory, setFormCategory] = useState<FinancialCategory>(
    SALE_CATEGORIES[0]
  );
  const [formPeriod, setFormPeriod] = useState<string>(
    periods[periods.length - 1] ?? '2026-11'
  );
  const [formAmount, setFormAmount] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const launchedIds = useMemo(
    () => new Set(launchedEntities.map((e) => e.id)),
    [launchedEntities]
  );

  const scopedEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (!launchedIds.has(entry.entityId)) return false;
      if (selectedEntityId !== 'ALL' && entry.entityId !== selectedEntityId) {
        return false;
      }
      if (selectedPeriod !== 'ALL' && entry.period !== selectedPeriod) {
        return false;
      }
      return true;
    });
  }, [entries, launchedIds, selectedEntityId, selectedPeriod]);

  const ledgerEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return scopedEntries;
    return scopedEntries.filter((entry) => {
      const entity = launchedEntities.find((e) => e.id === entry.entityId);
      return (
        entry.entityId.toLowerCase().includes(q) ||
        (entity?.name.toLowerCase().includes(q) ?? false) ||
        entry.category.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.period.includes(q)
      );
    });
  }, [scopedEntries, search, launchedEntities]);

  const statementMetrics = useMemo(() => {
    const sumByCategory = (cat: FinancialCategory, type: FinancialEntryType) =>
      scopedEntries
        .filter((e) => e.type === type && e.category === cat)
        .reduce((sum, e) => sum + e.amountUsd, 0);

    const subRev = sumByCategory('Subscription Revenue', 'Sale');
    const entRev = sumByCategory('Enterprise License', 'Sale');
    const usageRev = sumByCategory('Usage / API Metering', 'Sale');
    const totalRevenue = subRev + entRev + usageRev;

    const cogsCloud = sumByCategory('Cloud & AI Inference', 'Expense');
    const grossProfit = totalRevenue - cogsCloud;

    const opexRd = sumByCategory('Engineering & R&D', 'Expense');
    const opexSales = sumByCategory('Sales & Marketing', 'Expense');
    const opexCompliance = sumByCategory('Compliance & Security', 'Expense');
    const totalOpex = opexRd + opexSales + opexCompliance;

    const totalExpenses = cogsCloud + totalOpex;
    const netIncome = totalRevenue - totalExpenses;

    const activePeriodsInScope = Array.from(
      new Set(scopedEntries.map((e) => e.period))
    ).sort((a, b) => a.localeCompare(b));

    const latestPeriod =
      selectedPeriod !== 'ALL'
        ? selectedPeriod
        : activePeriodsInScope[activePeriodsInScope.length - 1] ?? null;

    const latestMonthRevenue = latestPeriod
      ? scopedEntries
          .filter((e) => e.type === 'Sale' && e.period === latestPeriod)
          .reduce((sum, e) => sum + e.amountUsd, 0)
      : 0;

    return {
      subRev,
      entRev,
      usageRev,
      totalRevenue,
      cogsCloud,
      grossProfit,
      opexRd,
      opexSales,
      opexCompliance,
      totalOpex,
      totalExpenses,
      netIncome,
      latestPeriod,
      latestMonthRevenue,
      runRateArr: latestMonthRevenue * 12,
      monthCount: Math.max(activePeriodsInScope.length, 1),
    };
  }, [scopedEntries, selectedPeriod]);

  const monthlyTrend = useMemo(() => {
    const entityFiltered = entries.filter((entry) => {
      if (!launchedIds.has(entry.entityId)) return false;
      if (selectedEntityId !== 'ALL' && entry.entityId !== selectedEntityId) {
        return false;
      }
      return true;
    });

    const periodKeys = Array.from(
      new Set(entityFiltered.map((e) => e.period))
    ).sort((a, b) => a.localeCompare(b));

    const rows = periodKeys.map((period) => {
      const sales = entityFiltered
        .filter((e) => e.period === period && e.type === 'Sale')
        .reduce((sum, e) => sum + e.amountUsd, 0);
      const expenses = entityFiltered
        .filter((e) => e.period === period && e.type === 'Expense')
        .reduce((sum, e) => sum + e.amountUsd, 0);
      return {
        period,
        sales,
        expenses,
        net: sales - expenses,
      };
    });

    const maxBar = Math.max(
      1,
      ...rows.map((r) => Math.max(r.sales, r.expenses))
    );

    return { rows, maxBar };
  }, [entries, launchedIds, selectedEntityId]);

  const entityBreakdown = useMemo(() => {
    const targetEntities =
      selectedEntityId === 'ALL'
        ? launchedEntities
        : launchedEntities.filter((e) => e.id === selectedEntityId);

    return targetEntities
      .map((entity) => {
        const entityEntries = scopedEntries.filter(
          (e) => e.entityId === entity.id
        );
        const sales = entityEntries
          .filter((e) => e.type === 'Sale')
          .reduce((sum, e) => sum + e.amountUsd, 0);
        const expenses = entityEntries
          .filter((e) => e.type === 'Expense')
          .reduce((sum, e) => sum + e.amountUsd, 0);
        const months =
          selectedPeriod !== 'ALL'
            ? 1
            : Math.max(
                new Set(entityEntries.map((e) => e.period)).size,
                1
              );
        const approvedCap = entity.monthlyBudgetUsd * months;
        const budgetVariance = approvedCap - expenses;
        const netIncome = sales - expenses;
        const marginPct = sales > 0 ? (netIncome / sales) * 100 : 0;

        return {
          entity,
          sales,
          expenses,
          approvedCap,
          budgetVariance,
          netIncome,
          marginPct,
        };
      })
      .sort((a, b) => b.sales - a.sales);
  }, [launchedEntities, scopedEntries, selectedEntityId, selectedPeriod]);

  const selectedEntity = launchedEntities.find(
    (e) => e.id === selectedEntityId
  );

  function handleExportCurrentStatement() {
    const scopeSlug = selectedEntityId === 'ALL' ? 'Consolidated' : selectedEntityId;
    const periodSlug = selectedPeriod === 'ALL' ? 'All_Periods' : selectedPeriod;

    if (statementView === 'income-statement') {
      const headers = ['Line Item', 'Classification', 'Amount USD', '% of Revenue'];
      const rev = statementMetrics.totalRevenue;
      const rows = [
        ['Subscription Revenue', 'Revenue', String(statementMetrics.subRev), formatPct(statementMetrics.subRev, rev)],
        ['Enterprise License', 'Revenue', String(statementMetrics.entRev), formatPct(statementMetrics.entRev, rev)],
        ['Usage / API Metering', 'Revenue', String(statementMetrics.usageRev), formatPct(statementMetrics.usageRev, rev)],
        ['Total Gross Revenue', 'Subtotal', String(rev), '100.0%'],
        ['Cloud & AI Inference', 'Cost of Revenue', String(statementMetrics.cogsCloud), formatPct(statementMetrics.cogsCloud, rev)],
        ['Gross Profit', 'Subtotal', String(statementMetrics.grossProfit), formatPct(statementMetrics.grossProfit, rev)],
        ['Engineering & R&D', 'Operating Expense', String(statementMetrics.opexRd), formatPct(statementMetrics.opexRd, rev)],
        ['Sales & Marketing', 'Operating Expense', String(statementMetrics.opexSales), formatPct(statementMetrics.opexSales, rev)],
        ['Compliance & Security', 'Operating Expense', String(statementMetrics.opexCompliance), formatPct(statementMetrics.opexCompliance, rev)],
        ['Total Operating Expenses', 'Subtotal', String(statementMetrics.totalOpex), formatPct(statementMetrics.totalOpex, rev)],
        ['Net Operating Income (EBITDA)', 'Net Total', String(statementMetrics.netIncome), formatPct(statementMetrics.netIncome, rev)],
      ];
      onExportStatementCsv(
        `ROLLERO_Income_Statement_${scopeSlug}_${periodSlug}.csv`,
        headers,
        rows
      );
      return;
    }

    const headers = [
      'Entity ID',
      'Operating LLC',
      'Stage',
      'Actual Sales USD',
      'Actual Expenses USD',
      'Approved Budget Cap USD',
      'Budget Variance USD',
      'Net Operating Income USD',
      'Net Margin %',
    ];
    const rows = entityBreakdown.map((r) => [
      r.entity.id,
      r.entity.name,
      r.entity.stage,
      String(r.sales),
      String(r.expenses),
      String(r.approvedCap),
      String(r.budgetVariance),
      String(r.netIncome),
      `${r.marginPct.toFixed(1)}%`,
    ]);
    onExportStatementCsv(
      `ROLLERO_Budget_Variance_${scopeSlug}_${periodSlug}.csv`,
      headers,
      rows
    );
  }

  async function handleSubmitEntry(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!launchedIds.has(formEntityId)) {
      setFormError('Only Production or Maintenance products can record post-launch financials.');
      return;
    }
    if (!/^20[0-9]{2}-(0[1-9]|1[0-2])$/.test(formPeriod.trim())) {
      setFormError('Period must follow YYYY-MM format (for example, 2026-11).');
      return;
    }
    const parsedAmount = Number(formAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 100_000_000) {
      setFormError('Amount must be a positive USD figure up to $100,000,000.');
      return;
    }
    if (!formDescription.trim()) {
      setFormError('Please provide a transaction description.');
      return;
    }

    setBusyId('record-form');
    try {
      await onRecordEntry({
        entityId: formEntityId,
        type: formType,
        category: formCategory,
        period: formPeriod.trim(),
        amountUsd: Math.round(parsedAmount),
        description: formDescription.trim(),
      });
      setFormAmount('');
      setFormDescription('');
      setShowForm(false);
    } finally {
      setBusyId(null);
    }
  }

  if (launchedEntities.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
        <h2 className="font-display text-base font-semibold text-slate-900">
          No Launched Products Available
        </h2>
        <p className="text-xs text-slate-500 mt-1.5 max-w-md mx-auto">
          Promote an operating LLC to Production or Maintenance on the Stage-Gate Board to begin
          tracking post-launch sales, expenses, and financial statements.
        </p>
      </div>
    );
  }

  const maxEntitySales = Math.max(1, ...entityBreakdown.map((r) => r.sales));

  return (
    <div className="space-y-8">
      {/* Scope & Period Control Bar */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Launched Operating Subsidiaries · {launchedEntities.length} Active Products
          </div>
          <h2 className="font-display text-base font-semibold text-slate-900 mt-0.5">
            {selectedEntity
              ? `${selectedEntity.id} · ${selectedEntity.name}`
              : 'Consolidated Launched Portfolio Financials'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by launched product"
            value={selectedEntityId}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedEntityId(nextId);
              if (nextId !== 'ALL') setFormEntityId(nextId);
            }}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
          >
            <option value="ALL">All Launched Products ({launchedEntities.length})</option>
            {launchedEntities.map((ent) => (
              <option key={ent.id} value={ent.id}>
                {ent.id} — {ent.name} ({ent.stage})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by accounting period"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
          >
            <option value="ALL">All Periods ({periods.length})</option>
            {[...periods].reverse().map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              if (selectedEntityId !== 'ALL') {
                setFormEntityId(selectedEntityId);
              }
              setShowForm((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Record Sale / Expense</span>
          </button>
        </div>
      </section>

      {/* 4-column flat KPI strip */}
      <section aria-label="Post-Launch Financial Summary">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Gross Sales Revenue</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatCurrency(statementMetrics.totalRevenue)}
            </div>
            <div className="text-xs text-slate-600 mt-1.5 font-mono tabular-nums">
              Gross Margin {formatPct(statementMetrics.grossProfit, statementMetrics.totalRevenue)}
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Total Expenses (COGS + OpEx)</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatCurrency(statementMetrics.totalExpenses)}
            </div>
            <div className="text-xs text-slate-600 mt-1.5 font-mono tabular-nums">
              Cloud COGS {formatCurrency(statementMetrics.cogsCloud)} · OpEx{' '}
              {formatCurrency(statementMetrics.totalOpex)}
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Net Operating Income (EBITDA)</div>
            <div
              className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
                statementMetrics.netIncome >= 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {formatCurrency(statementMetrics.netIncome)}
            </div>
            <div className="text-xs text-slate-600 mt-1.5 font-mono tabular-nums">
              Net Margin {formatPct(statementMetrics.netIncome, statementMetrics.totalRevenue)}
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Annualized Run-Rate (ARR)</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatCurrency(statementMetrics.runRateArr)}
            </div>
            <div className="text-xs text-slate-600 mt-1.5 font-mono tabular-nums">
              Based on {statementMetrics.latestPeriod ?? 'N/A'} revenue (
              {formatCurrency(statementMetrics.latestMonthRevenue)}/mo)
            </div>
          </div>
        </div>
      </section>

      {/* Inline Record Sale / Expense Form */}
      {showForm && (
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="pb-3 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Record Post-Launch Sale or Expense Entry
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Posted entries immediately update GAAP P&L statements, cash flow variance, and the
                audit trail.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmitEntry} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label
                  htmlFor="fin-entity"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Launched Product
                </label>
                <select
                  id="fin-entity"
                  value={formEntityId}
                  onChange={(e) => setFormEntityId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                >
                  {launchedEntities.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.id} — {ent.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="fin-type"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Entry Type
                </label>
                <select
                  id="fin-type"
                  value={formType}
                  onChange={(e) => {
                    const nextType = e.target.value as FinancialEntryType;
                    setFormType(nextType);
                    setFormCategory(
                      nextType === 'Sale' ? SALE_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
                    );
                  }}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="Sale">Sale (Revenue)</option>
                  <option value="Expense">Expense (Cost)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="fin-category"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Statement Line Category
                </label>
                <select
                  id="fin-category"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as FinancialCategory)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                >
                  {(formType === 'Sale' ? SALE_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="fin-period"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Period (YYYY-MM)
                </label>
                <input
                  id="fin-period"
                  type="text"
                  required
                  pattern="20[0-9]{2}-(0[1-9]|1[0-2])"
                  value={formPeriod}
                  onChange={(e) => setFormPeriod(e.target.value)}
                  placeholder="2026-11"
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label
                  htmlFor="fin-amount"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Amount (USD)
                </label>
                <input
                  id="fin-amount"
                  type="number"
                  required
                  min={1}
                  max={100000000}
                  step={1}
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  placeholder="12500"
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="fin-desc"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Transaction Description
                </label>
                <input
                  id="fin-desc"
                  type="text"
                  required
                  maxLength={300}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Enterprise contract renewal, cloud GPU compute invoice, etc."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === 'record-form'}
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md whitespace-nowrap"
                >
                  Post Entry as {activePartner}
                </button>
              </div>
            </div>

            {formError && <p className="text-xs text-red-700">{formError}</p>}
          </form>
        </section>
      )}

      {/* Financial Statements (GAAP P&L + Cash Flow & Budget Variance) */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Financial Statements
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedEntity ? `${selectedEntity.name} (${selectedEntity.id})` : 'Consolidated Launched Subsidiaries'}{' '}
              · {selectedPeriod === 'ALL' ? 'Cumulative Recorded Periods' : `Period ${selectedPeriod}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex border border-slate-300 rounded-md overflow-hidden bg-slate-50">
              <button
                type="button"
                onClick={() => setStatementView('income-statement')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statementView === 'income-statement'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Income Statement (P&L)
              </button>
              <button
                type="button"
                onClick={() => setStatementView('cashflow-budget')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statementView === 'cashflow-budget'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cash Flow & Budget Variance
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCurrentStatement}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Export Statement CSV</span>
            </button>
          </div>
        </div>

        {statementView === 'income-statement' ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Statement Line Item</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Amount (USD)</th>
                  <th className="py-2.5 pl-4 text-right whitespace-nowrap">% of Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                <tr className="bg-slate-50/70">
                  <td colSpan={3} className="py-2 px-2 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                    Revenue
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-4 pr-4 text-slate-700">Subscription Revenue</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.subRev)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500">
                    {formatPct(statementMetrics.subRev, statementMetrics.totalRevenue)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-4 pr-4 text-slate-700">Enterprise License</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.entRev)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500">
                    {formatPct(statementMetrics.entRev, statementMetrics.totalRevenue)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-4 pr-4 text-slate-700">Usage / API Metering</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.usageRev)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500">
                    {formatPct(statementMetrics.usageRev, statementMetrics.totalRevenue)}
                  </td>
                </tr>
                <tr className="bg-slate-50 font-semibold">
                  <td className="py-2.5 pr-4 text-slate-900">Total Gross Revenue</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.totalRevenue)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-700">
                    {statementMetrics.totalRevenue > 0 ? '100.0%' : '0.0%'}
                  </td>
                </tr>

                <tr className="bg-slate-50/70">
                  <td colSpan={3} className="py-2 px-2 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                    Cost of Revenue & Gross Margin
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-4 pr-4 text-slate-700">Cloud & AI Inference</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.cogsCloud)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500">
                    {formatPct(statementMetrics.cogsCloud, statementMetrics.totalRevenue)}
                  </td>
                </tr>
                <tr className="bg-slate-50 font-semibold">
                  <td className="py-2.5 pr-4 text-slate-900">Gross Profit</td>
                  <td
                    className={`py-2.5 px-4 text-right font-mono tabular-nums ${
                      statementMetrics.grossProfit >= 0 ? 'text-slate-900' : 'text-red-700'
                    }`}
                  >
                    {formatCurrency(statementMetrics.grossProfit)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-700">
                    {formatPct(statementMetrics.grossProfit, statementMetrics.totalRevenue)}
                  </td>
                </tr>

                <tr className="bg-slate-50/70">
                  <td colSpan={3} className="py-2 px-2 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                    Operating Expenses
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-4 pr-4 text-slate-700">Engineering & R&D</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.opexRd)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500">
                    {formatPct(statementMetrics.opexRd, statementMetrics.totalRevenue)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-4 pr-4 text-slate-700">Sales & Marketing</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.opexSales)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500">
                    {formatPct(statementMetrics.opexSales, statementMetrics.totalRevenue)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-4 pr-4 text-slate-700">Compliance & Security</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.opexCompliance)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500">
                    {formatPct(statementMetrics.opexCompliance, statementMetrics.totalRevenue)}
                  </td>
                </tr>
                <tr className="bg-slate-50 font-semibold">
                  <td className="py-2.5 pr-4 text-slate-900">Total Operating Expenses</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {formatCurrency(statementMetrics.totalOpex)}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-700">
                    {formatPct(statementMetrics.totalOpex, statementMetrics.totalRevenue)}
                  </td>
                </tr>

                <tr className="border-t-2 border-slate-300 bg-slate-100/80 font-semibold text-sm">
                  <td className="py-3 pr-4 text-slate-900">Net Operating Income (EBITDA)</td>
                  <td
                    className={`py-3 px-4 text-right font-mono tabular-nums ${
                      statementMetrics.netIncome >= 0 ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {formatCurrency(statementMetrics.netIncome)}
                  </td>
                  <td className="py-3 pl-4 text-right font-mono tabular-nums text-slate-900">
                    {formatPct(statementMetrics.netIncome, statementMetrics.totalRevenue)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Launched Entity</th>
                  <th className="py-2.5 px-4">Stage</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Actual Sales</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Actual Expenses</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Approved Cap</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Budget Variance</th>
                  <th className="py-2.5 pl-4 text-right whitespace-nowrap">Net Cash Flow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {entityBreakdown.map((row) => (
                  <tr key={row.entity.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onInspectEntity(row.entity.id)}
                        className="text-left hover:text-blue-700"
                      >
                        <span className="font-mono font-semibold text-slate-500 mr-2">
                          {row.entity.id}
                        </span>
                        <span className="font-medium text-slate-900">{row.entity.name}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StageLabel stage={row.entity.stage} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                      {formatCurrency(row.sales)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {formatCurrency(row.expenses)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                      {formatCurrency(row.approvedCap)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-medium ${
                        row.budgetVariance >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {row.budgetVariance >= 0
                        ? `+${formatCurrency(row.budgetVariance)}`
                        : formatCurrency(row.budgetVariance)}
                    </td>
                    <td
                      className={`py-3 pl-4 text-right font-mono tabular-nums font-semibold ${
                        row.netIncome >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {formatCurrency(row.netIncome)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Financial Analytics: Monthly Trend + Product Ranking */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Monthly Revenue vs. Expenses Trend
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Operating performance across recorded accounting periods
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-600 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-blue-700 rounded-xs inline-block" />
                  <span>Sales</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-slate-400 rounded-xs inline-block" />
                  <span>Expenses</span>
                </span>
              </div>
            </div>

            {monthlyTrend.rows.length === 0 ? (
              <div className="py-14 text-center text-xs text-slate-500">
                No monthly financial entries recorded for this product scope yet.
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4 items-end min-h-[180px] pt-4 border-b border-slate-200 pb-4">
                  {monthlyTrend.rows.map((row) => {
                    const salesPct = Math.max(
                      6,
                      Math.round((row.sales / monthlyTrend.maxBar) * 100)
                    );
                    const expPct = Math.max(
                      6,
                      Math.round((row.expenses / monthlyTrend.maxBar) * 100)
                    );
                    return (
                      <div key={row.period} className="flex flex-col items-center gap-2">
                        <div className="w-full h-36 flex items-end justify-center gap-2 px-2">
                          <div className="w-7 flex flex-col items-center justify-end h-full">
                            <div
                              className="w-full bg-blue-700 rounded-t-xs transition-all"
                              style={{ height: `${salesPct}%` }}
                              title={`Sales: ${formatCurrency(row.sales)}`}
                            />
                          </div>
                          <div className="w-7 flex flex-col items-center justify-end h-full">
                            <div
                              className="w-full bg-slate-400 rounded-t-xs transition-all"
                              style={{ height: `${expPct}%` }}
                              title={`Expenses: ${formatCurrency(row.expenses)}`}
                            />
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="font-mono text-xs font-semibold text-slate-900">
                            {row.period}
                          </div>
                          <div className="font-mono text-[11px] text-slate-600 tabular-nums mt-0.5">
                            {formatCurrency(row.sales)} / {formatCurrency(row.expenses)}
                          </div>
                          <div
                            className={`font-mono text-[11px] font-medium tabular-nums ${
                              row.net >= 0 ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            Net {formatCurrency(row.net)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Launched Product Performance
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Revenue contribution and net operating margin by subsidiary
            </p>
          </div>

          <div className="mt-4 divide-y divide-slate-200">
            {entityBreakdown.map((row) => {
              const barPct = Math.round((row.sales / maxEntitySales) * 100);
              return (
                <div key={row.entity.id} className="py-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onInspectEntity(row.entity.id)}
                      className="truncate text-left hover:text-blue-700"
                    >
                      <span className="font-mono font-semibold text-slate-500 mr-1.5">
                        {row.entity.id}
                      </span>
                      <span className="font-medium text-slate-900">{row.entity.name}</span>
                    </button>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                      {formatCurrency(row.sales)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-slate-800"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
                    <span>Exp {formatCurrency(row.expenses)}</span>
                    <span
                      className={
                        row.netIncome >= 0 ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'
                      }
                    >
                      Net {formatCurrency(row.netIncome)} ({row.marginPct.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Transaction Ledger */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Sales & Expense Transaction Ledger
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {ledgerEntries.length} posted records in Firestore
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ledger by entity or line item..."
              aria-label="Search financial ledger"
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Period</th>
                <th className="py-3 px-4 whitespace-nowrap">Entity</th>
                <th className="py-3 px-4 whitespace-nowrap">Type</th>
                <th className="py-3 px-4 whitespace-nowrap">Category</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 whitespace-nowrap">Recorded By</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {ledgerEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 px-4 text-center text-slate-500">
                    No financial entries match the selected filters.
                  </td>
                </tr>
              ) : (
                ledgerEntries.map((entry) => {
                  const entity = launchedEntities.find((e) => e.id === entry.entityId);
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {entry.period}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-mono font-semibold text-slate-500 mr-1.5">
                          {entry.entityId}
                        </span>
                        <span className="font-medium text-slate-900">
                          {entity?.name ?? entry.entityId}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            entry.type === 'Sale' ? 'text-emerald-700' : 'text-slate-700'
                          }`}
                        >
                          {entry.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        {entry.category}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{entry.description}</td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {entry.recordedBy}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                          entry.type === 'Sale' ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {entry.type === 'Sale'
                          ? `+${formatCurrency(entry.amountUsd)}`
                          : `-${formatCurrency(entry.amountUsd)}`}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={busyId === entry.id}
                          onClick={async () => {
                            setBusyId(entry.id);
                            try {
                              await onDeleteEntry(entry);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          aria-label={`Delete entry ${entry.id}`}
                          className="inline-flex items-center gap-1 text-red-700 hover:text-red-800 disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
