import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  Link2,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  CLIENT_ROLE_PROFILES,
  getClientRoleProfilesForAsset,
  getSubmodulesForAsset,
  OMNIFLOW_ASSET_ID,
  OMNIFLOW_ASSET_NAME,
  RELAY_STUDIO_ASSET_ID,
  RELAY_STUDIO_ASSET_NAME,
  ROLLERO_NEWS_ASSET_ID,
  ROLLERO_NEWS_ASSET_NAME,
  STAFF_ROLE_PROFILES,
} from '../data/rolleroPortfolio';
import { BELINDA_BETA_EMAIL, CORPORATE_DOMAIN } from '../firebase';
import {
  ClientAccount,
  ClientRoleKey,
  DaviSubmodule,
  OverseenAsset,
  StaffAccount,
  StaffRoleKey,
} from '../types/governance';

interface OnboardingAndAssetsModuleProps {
  staffAccounts: StaffAccount[];
  overseenAssets: OverseenAsset[];
  clientAccounts: ClientAccount[];
  daviModules: DaviSubmodule[];
  betaTestingAsBelinda: boolean;
  onToggleBetaBelinda: (enabled: boolean) => Promise<void>;
  onProvisionStaff: (params: {
    email: string;
    displayName: string;
    role: string;
    staffRoleKey: StaffRoleKey;
    isBetaTestAccount?: boolean;
    notes?: string;
  }) => Promise<void>;
  onEditStaff: (
    staffId: string,
    patch: Partial<Pick<StaffAccount, 'staffRoleKey' | 'assignedDuties' | 'status' | 'role'>>
  ) => Promise<void>;
  onUpdateAsset: (
    assetId: string,
    patch: Partial<
      Pick<
        OverseenAsset,
        | 'connectionStatus'
        | 'environment'
        | 'repositoryUrl'
        | 'productionUrl'
        | 'firebaseProjectId'
        | 'overseenModules'
        | 'clientOnboardingEnabled'
        | 'leadOperatorEmail'
        | 'notes'
      >
    >
  ) => Promise<void>;
  onOnboardClient: (params: {
    clientEmail: string;
    clientName: string;
    organizationName: string;
    clientRoleKey: ClientRoleKey;
    assignedDuties?: string[];
    assetId: string;
    assetName: string;
    enabledModules: string[];
    unitAllocation: number;
    status: ClientAccount['status'];
    onboardedBy: string;
    notes: string;
  }) => Promise<void>;
  onEditClient: (
    clientId: string,
    patch: Partial<Pick<ClientAccount, 'status' | 'clientRoleKey' | 'assignedDuties' | 'enabledModules'>>
  ) => Promise<void>;
  onRevokeClient: (client: ClientAccount) => Promise<void>;
  onPreviewClient: (client: ClientAccount) => void;
}

type OnboardingTab = 'clients' | 'assets' | 'staff';

export function OnboardingAndAssetsModule({
  staffAccounts,
  overseenAssets,
  clientAccounts,
  daviModules,
  betaTestingAsBelinda,
  onToggleBetaBelinda,
  onProvisionStaff,
  onEditStaff,
  onUpdateAsset,
  onOnboardClient,
  onEditClient,
  onRevokeClient,
  onPreviewClient,
}: OnboardingAndAssetsModuleProps) {
  const [activeTab, setActiveTab] = useState<OnboardingTab>('clients');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(
    overseenAssets.find((a) => a.entityId === 'ENT-001')?.id ?? overseenAssets[0]?.id ?? 'AST-ENT-001'
  );
  const activeAsset =
    overseenAssets.find((a) => a.id === selectedAssetId) ??
    overseenAssets.find((a) => a.entityId === 'ENT-001') ??
    overseenAssets[0];

  // Asset Link Draft State
  const [connectionStatus, setConnectionStatus] = useState<OverseenAsset['connectionStatus']>(
    activeAsset?.connectionStatus ?? 'Awaiting Project Access'
  );
  const [environment, setEnvironment] = useState<OverseenAsset['environment']>(
    activeAsset?.environment ?? 'Sandbox / Beta'
  );
  const [repositoryUrl, setRepositoryUrl] = useState(activeAsset?.repositoryUrl ?? '');
  const [productionUrl, setProductionUrl] = useState(activeAsset?.productionUrl ?? '');
  const [firebaseProjectId, setFirebaseProjectId] = useState(
    activeAsset?.firebaseProjectId ?? ''
  );
  const [leadOperatorEmail, setLeadOperatorEmail] = useState(
    activeAsset?.leadOperatorEmail ?? BELINDA_BETA_EMAIL
  );
  const [assetNotes, setAssetNotes] = useState(activeAsset?.notes ?? '');
  const [overseenModules, setOverseenModules] = useState<string[]>(
    activeAsset?.overseenModules ?? daviModules.map((m) => m.id)
  );
  const [clientOnboardingEnabled, setClientOnboardingEnabled] = useState(
    activeAsset?.clientOnboardingEnabled ?? true
  );
  const [savingAsset, setSavingAsset] = useState(false);
  const [assetSavedMsg, setAssetSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!activeAsset) return;
    setConnectionStatus(activeAsset.connectionStatus);
    setEnvironment(activeAsset.environment);
    setRepositoryUrl(activeAsset.repositoryUrl);
    setProductionUrl(activeAsset.productionUrl);
    setFirebaseProjectId(activeAsset.firebaseProjectId);
    setLeadOperatorEmail(activeAsset.leadOperatorEmail);
    setAssetNotes(activeAsset.notes);
    setOverseenModules(activeAsset.overseenModules);
    setClientOnboardingEnabled(activeAsset.clientOnboardingEnabled);
  }, [activeAsset]);

  // Add Level 1 Staff Form
  const [showNewStaff, setShowNewStaff] = useState(false);
  const [staffEmail, setStaffEmail] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffRoleKey, setStaffRoleKey] = useState<StaffRoleKey>('onboarding-lead');
  const [staffError, setStaffError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Add Level 2 Client Form
  const [showNewClient, setShowNewClient] = useState(false);
  const [selectedClientAssetId, setSelectedClientAssetId] = useState<string>('ENT-001');
  const [clientEmail, setClientEmail] = useState('');
  const [clientName, setClientName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [clientRoleKey, setClientRoleKey] = useState<ClientRoleKey>('property-manager');
  const [selectedModules, setSelectedModules] = useState<string[]>(
    CLIENT_ROLE_PROFILES['property-manager'].defaultModules
  );
  const [unitAllocation, setUnitAllocation] = useState('150');
  const [clientStatus, setClientStatus] = useState<ClientAccount['status']>('Beta Testing');
  const [clientNotes, setClientNotes] = useState('');
  const [clientError, setClientError] = useState<string | null>(null);

  const availableProducts = [
    {
      entityId: 'ENT-001',
      name:
        overseenAssets.find((a) => a.entityId === 'ENT-001')?.name ??
        'Davi AI Portfolio Ecosystem',
    },
    {
      entityId: OMNIFLOW_ASSET_ID,
      name:
        overseenAssets.find((a) => a.entityId === OMNIFLOW_ASSET_ID)?.name ??
        OMNIFLOW_ASSET_NAME,
    },
    {
      entityId: RELAY_STUDIO_ASSET_ID,
      name:
        overseenAssets.find((a) => a.entityId === RELAY_STUDIO_ASSET_ID)?.name ??
        RELAY_STUDIO_ASSET_NAME,
    },
    {
      entityId: ROLLERO_NEWS_ASSET_ID,
      name:
        overseenAssets.find((a) => a.entityId === ROLLERO_NEWS_ASSET_ID)?.name ??
        ROLLERO_NEWS_ASSET_NAME,
    },
  ];

  function handleSelectClientProduct(nextAssetEntityId: string) {
    setSelectedClientAssetId(nextAssetEntityId);
    const defaultRole: ClientRoleKey =
      nextAssetEntityId === ROLLERO_NEWS_ASSET_ID
        ? 'news-reader'
        : nextAssetEntityId === OMNIFLOW_ASSET_ID
          ? 'omniflow-supervisor'
          : nextAssetEntityId === RELAY_STUDIO_ASSET_ID
            ? 'relay-director'
            : 'property-manager';
    setClientRoleKey(defaultRole);
    setSelectedModules(CLIENT_ROLE_PROFILES[defaultRole].defaultModules);
    if (nextAssetEntityId === ROLLERO_NEWS_ASSET_ID) {
      setUnitAllocation('25');
    } else if (nextAssetEntityId === OMNIFLOW_ASSET_ID || nextAssetEntityId === RELAY_STUDIO_ASSET_ID) {
      setUnitAllocation('10');
    } else {
      setUnitAllocation('150');
    }
  }

  function handleSelectClientRolePreset(nextRole: ClientRoleKey) {
    setClientRoleKey(nextRole);
    setSelectedModules(CLIENT_ROLE_PROFILES[nextRole].defaultModules);
  }

  function toggleModuleSelection(modId: string) {
    setSelectedModules((prev) => {
      if (prev.includes(modId)) {
        return prev.length > 1 ? prev.filter((id) => id !== modId) : prev;
      }
      return [...prev, modId];
    });
  }

  function toggleAssetModule(modId: string) {
    setOverseenModules((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  }

  async function handleSaveAsset(e: FormEvent) {
    e.preventDefault();
    if (!activeAsset) return;
    setSavingAsset(true);
    setAssetSavedMsg(null);
    try {
      await onUpdateAsset(activeAsset.id, {
        connectionStatus,
        environment,
        repositoryUrl,
        productionUrl,
        firebaseProjectId,
        overseenModules,
        clientOnboardingEnabled,
        leadOperatorEmail,
        notes: assetNotes,
      });
      setAssetSavedMsg(`Saved! ${activeAsset.name} is updated in Rollero OS.`);
    } finally {
      setSavingAsset(false);
    }
  }

  async function handleAddStaff(e: FormEvent) {
    e.preventDefault();
    const cleanEmail = staffEmail.trim().toLowerCase();
    if (!cleanEmail.endsWith(`@${CORPORATE_DOMAIN}`)) {
      setStaffError(`Level 1 staff must use an @${CORPORATE_DOMAIN} corporate address.`);
      return;
    }
    if (!staffName.trim()) {
      setStaffError('Enter staff member full name.');
      return;
    }
    setStaffError(null);
    setBusyKey('new-staff');
    try {
      await onProvisionStaff({
        email: cleanEmail,
        displayName: staffName.trim(),
        role: STAFF_ROLE_PROFILES[staffRoleKey].title,
        staffRoleKey,
        isBetaTestAccount: false,
      });
      setStaffEmail('');
      setStaffName('');
      setShowNewStaff(false);
    } finally {
      setBusyKey(null);
    }
  }

  async function handleAddClient(e: FormEvent) {
    e.preventDefault();
    const cleanEmail = clientEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setClientError('Enter a valid client email address.');
      return;
    }
    if (cleanEmail.endsWith(`@${CORPORATE_DOMAIN}`)) {
      setClientError(
        `Client accounts use their own email address—not @${CORPORATE_DOMAIN}.`
      );
      return;
    }
    if (!clientName.trim() || !orgName.trim()) {
      setClientError('Client name and organization name are required.');
      return;
    }
    setClientError(null);
    setBusyKey('new-client');
    const selectedProduct =
      availableProducts.find((p) => p.entityId === selectedClientAssetId) ?? availableProducts[0];
    try {
      await onOnboardClient({
        clientEmail: cleanEmail,
        clientName: clientName.trim(),
        organizationName: orgName.trim(),
        clientRoleKey,
        assignedDuties: CLIENT_ROLE_PROFILES[clientRoleKey].defaultDuties,
        assetId: selectedProduct.entityId,
        assetName: selectedProduct.name,
        enabledModules: selectedModules,
        unitAllocation: Number(unitAllocation) || 100,
        status: clientStatus,
        onboardedBy: BELINDA_BETA_EMAIL,
        notes: clientNotes.trim(),
      });
      setClientEmail('');
      setClientName('');
      setOrgName('');
      setClientNotes('');
      setShowNewClient(false);
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Guided Header & Tab Bar */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Client Onboarding, Linked Products &amp; Staff Access
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Set up external clients with their own emails and role dashboards, connect Davi as
              your first overseen asset, and manage @rolleroassets.com staff seats.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md self-start"
            role="tablist"
            aria-label="Onboarding workspace sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'clients'}
              onClick={() => setActiveTab('clients')}
              className={`px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                activeTab === 'clients'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Client Onboarding ({clientAccounts.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'assets'}
              onClick={() => setActiveTab('assets')}
              className={`px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                activeTab === 'assets'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Linked Assets ({overseenAssets.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'staff'}
              onClick={() => setActiveTab('staff')}
              className={`px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                activeTab === 'staff'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Staff &amp; Beta ({staffAccounts.length})
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: Level 2 Client Onboarding */}
      {activeTab === 'clients' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Level 2 · Client Portal Provisioning</span>
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                Onboarded Clients &amp; Software Role Dashboards
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Clients sign in with Email &amp; Password using their provisioned corporate email
                and see only the Davi or RolleroNews modules and workflows assigned to their role.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewClient((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showNewClient ? 'Close Form' : 'Onboard New Client'}</span>
            </button>
          </div>

          {showNewClient && (
            <form
              onSubmit={handleAddClient}
              className="mt-5 p-5 bg-slate-50 border border-slate-200 rounded-md space-y-4"
            >
              <div className="text-xs font-semibold text-slate-900">
                New Client Onboarding Details
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label
                    htmlFor="client-product"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Assigned Product
                  </label>
                  <select
                    id="client-product"
                    value={selectedClientAssetId}
                    onChange={(e) => handleSelectClientProduct(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    {availableProducts.map((product) => (
                      <option key={product.entityId} value={product.entityId}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="client-email"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Client Corporate Email
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="director@clientproperties.com"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-name"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Contact Full Name
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Morgan Ellis"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-org"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    {selectedClientAssetId === ROLLERO_NEWS_ASSET_ID
                      ? 'Organization / Desk'
                      : 'Company / Property Group'}
                  </label>
                  <input
                    id="client-org"
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder={
                      selectedClientAssetId === ROLLERO_NEWS_ASSET_ID
                        ? 'Alpine Institutional Research'
                        : 'Pacific Ridge Holdings'
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-units"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    {selectedClientAssetId === ROLLERO_NEWS_ASSET_ID
                      ? 'Subscriber Seats'
                      : 'Property Units'}
                  </label>
                  <input
                    id="client-units"
                    type="number"
                    min={1}
                    max={1000000}
                    value={unitAllocation}
                    onChange={(e) => setUnitAllocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-2">
                <div className="lg:col-span-5">
                  <label
                    htmlFor="client-role-key"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Client Dashboard Role Preset
                  </label>
                  <select
                    id="client-role-key"
                    value={clientRoleKey}
                    onChange={(e) => handleSelectClientRolePreset(e.target.value as ClientRoleKey)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    {getClientRoleProfilesForAsset(selectedClientAssetId).map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                    {CLIENT_ROLE_PROFILES[clientRoleKey].description}
                  </p>
                </div>

                <div className="lg:col-span-7">
                  <div className="text-xs font-medium text-slate-700 mb-1.5">
                    Included Software Modules (Click to customize)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {getSubmodulesForAsset(selectedClientAssetId, daviModules).map((mod) => {
                      const active = selectedModules.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => toggleModuleSelection(mod.id)}
                          className={`flex items-center gap-2 px-2.5 py-2 text-left text-xs rounded border ${
                            active
                              ? 'bg-blue-700 border-blue-700 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-slate-300'}`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{mod.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label
                    htmlFor="client-status"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="client-status"
                    value={clientStatus}
                    onChange={(e) => setClientStatus(e.target.value as ClientAccount['status'])}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="Onboarding">Onboarding</option>
                    <option value="Beta Testing">Beta Testing</option>
                    <option value="Active">Active</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="client-notes"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Setup Notes
                  </label>
                  <input
                    id="client-notes"
                    type="text"
                    maxLength={500}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="Initial tenant import & municipal rules verified."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              {clientError && <p className="text-xs text-red-700">{clientError}</p>}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewClient(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyKey === 'new-client'}
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md"
                >
                  Save Client Access
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Client Organization &amp; Email</th>
                  <th className="py-2.5 px-4">Role Dashboard</th>
                  <th className="py-2.5 px-4">Modules</th>
                  <th className="py-2.5 px-4 text-right">Units / Seats</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {clientAccounts.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-slate-900">{client.organizationName}</span>
                        <span className="text-[11px] font-medium text-blue-700">
                          · {client.assetName}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {client.clientName} · <span className="font-mono">{client.clientEmail}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Software role for ${client.clientEmail}`}
                        value={client.clientRoleKey}
                        onChange={(e) => {
                          const nextRole = e.target.value as ClientRoleKey;
                          const preset = CLIENT_ROLE_PROFILES[nextRole];
                          void onEditClient(client.id, {
                            clientRoleKey: nextRole,
                            assignedDuties: preset.defaultDuties,
                            enabledModules: preset.defaultModules,
                          });
                        }}
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded text-slate-800"
                      >
                        {getClientRoleProfilesForAsset(client.assetId).map((p) => (
                          <option key={p.key} value={p.key}>
                            {p.shortLabel}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                      {client.enabledModules.length} enabled
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                      {client.unitAllocation.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Status for ${client.clientEmail}`}
                        value={client.status}
                        onChange={(e) =>
                          void onEditClient(client.id, {
                            status: e.target.value as ClientAccount['status'],
                          })
                        }
                        className="px-2 py-1.5 text-xs bg-white border border-slate-300 rounded"
                      >
                        <option value="Onboarding">Onboarding</option>
                        <option value="Beta Testing">Beta Testing</option>
                        <option value="Active">Active</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onPreviewClient(client)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Preview Portal</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onRevokeClient(client)}
                          title="Remove client access"
                          className="p-1.5 text-slate-400 hover:text-red-700 rounded"
                          aria-label={`Revoke access for ${client.clientEmail}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
            <span>
              Clients only ever see their own organization and assigned Davi or RolleroNews
              tools—never internal Rollero OS data.
            </span>
          </div>
        </section>
      )}

      {/* TAB 2: Linked Assets (Davi AI Portfolio Ecosystem & RolleroNews) */}
      {activeTab === 'assets' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          {overseenAssets.length > 1 && (
            <div
              className="flex flex-wrap items-center gap-2 pb-4 mb-4 border-b border-slate-200"
              role="tablist"
              aria-label="Overseen assets selector"
            >
              {overseenAssets.map((asset) => {
                const isSelected = asset.id === activeAsset?.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedAssetId(asset.id);
                      setAssetSavedMsg(null);
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{asset.name}</span>
                    <span className={`ml-2 font-mono text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {asset.entityId} · {asset.connectionStatus}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Overseen Asset · {activeAsset?.entityId ?? 'ENT-001'} ({activeAsset?.name ?? 'Davi AI Portfolio Ecosystem'})
                </span>
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                Connect {activeAsset?.name ?? 'Project'} Links &amp; Submodules
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Control connection state, repository/live links, and client-accessible modules under
                Rollero OS.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-blue-700 whitespace-nowrap">
              {connectionStatus} · {environment}
            </span>
          </div>

          <form onSubmit={handleSaveAsset} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="asset-status"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Connection Status
                </label>
                <select
                  id="asset-status"
                  value={connectionStatus}
                  onChange={(e) =>
                    setConnectionStatus(e.target.value as OverseenAsset['connectionStatus'])
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="Awaiting Project Access">Awaiting Project Access</option>
                  <option value="Connected">Connected</option>
                  <option value="Telemetry Active">Telemetry Active</option>
                  <option value="Paused">Paused</option>
                </select>
              </div>

              <div>
                <label htmlFor="asset-env" className="block text-xs font-medium text-slate-700 mb-1">
                  Environment
                </label>
                <select
                  id="asset-env"
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value as OverseenAsset['environment'])}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="Sandbox / Beta">Sandbox / Beta</option>
                  <option value="Staging">Staging</option>
                  <option value="Production">Production</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="asset-lead"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Onboarding Lead
                </label>
                <input
                  id="asset-lead"
                  type="email"
                  value={leadOperatorEmail}
                  onChange={(e) => setLeadOperatorEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="asset-repo"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Source Repository URL
                </label>
                <input
                  id="asset-repo"
                  type="text"
                  maxLength={300}
                  value={repositoryUrl}
                  onChange={(e) => setRepositoryUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label
                  htmlFor="asset-prod"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Live App URL
                </label>
                <input
                  id="asset-prod"
                  type="text"
                  maxLength={300}
                  value={productionUrl}
                  onChange={(e) => setProductionUrl(e.target.value)}
                  placeholder="https://daviecosystem.rolleroassets.com"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label htmlFor="asset-fb" className="block text-xs font-medium text-slate-700 mb-1">
                  Firebase / Cloud Project ID
                </label>
                <input
                  id="asset-fb"
                  type="text"
                  maxLength={128}
                  value={firebaseProjectId}
                  onChange={(e) => setFirebaseProjectId(e.target.value)}
                  placeholder="davi-ecosystem-prod"
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-700 mb-2">
                {activeAsset?.name ?? 'Product'} Modules Available for Clients
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {getSubmodulesForAsset(activeAsset?.entityId ?? 'ENT-001', daviModules).map((mod) => {
                  const checked = overseenModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleAssetModule(mod.id)}
                      className={`flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md border transition-colors ${
                        checked
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ${checked ? 'text-white' : 'text-slate-300'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{mod.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-8">
                <label
                  htmlFor="asset-notes"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Integration Notes
                </label>
                <input
                  id="asset-notes"
                  type="text"
                  maxLength={600}
                  value={assetNotes}
                  onChange={(e) => setAssetNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div className="md:col-span-4 flex items-center justify-between gap-3 pt-4 md:pt-5">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clientOnboardingEnabled}
                    onChange={(e) => setClientOnboardingEnabled(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Client Onboarding Open</span>
                </label>
                <button
                  type="submit"
                  disabled={savingAsset || !activeAsset}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md whitespace-nowrap shrink-0"
                >
                  {savingAsset ? 'Saving...' : 'Save Asset Link'}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {assetSavedMsg ? (
                <p className="text-xs text-emerald-700 font-medium">{assetSavedMsg}</p>
              ) : (
                <span />
              )}
              {activeAsset?.productionUrl && (
                <a
                  href={activeAsset.productionUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-blue-700 hover:text-blue-800 font-medium whitespace-nowrap"
                >
                  <span>Open Linked {activeAsset.name}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </form>
        </section>
      )}

      {/* TAB 3: Level 1 Staff Roster & Beta Seat */}
      {activeTab === 'staff' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-blue-700">
                Level 1 · @{CORPORATE_DOMAIN} Staff Team
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                Staff Accounts, Roles &amp; Beta Testing Seat
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Assign each team member’s Rollero OS role dashboard or test onboarding directly as{' '}
                {BELINDA_BETA_EMAIL}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void onToggleBetaBelinda(!betaTestingAsBelinda)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  betaTestingAsBelinda
                    ? 'bg-blue-700 border-blue-700 text-white hover:bg-blue-800'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {betaTestingAsBelinda ? 'Testing as Belinda (Active)' : 'Test as Belinda'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowNewStaff((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Staff Member</span>
              </button>
            </div>
          </div>

          {showNewStaff && (
            <form
              onSubmit={handleAddStaff}
              className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-md space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="staff-email"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Corporate Email (@{CORPORATE_DOMAIN})
                  </label>
                  <input
                    id="staff-email"
                    type="email"
                    required
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder={`alex@${CORPORATE_DOMAIN}`}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="staff-name"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="staff-name"
                    type="text"
                    required
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="staff-role"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Assigned Role Dashboard
                  </label>
                  <select
                    id="staff-role"
                    value={staffRoleKey}
                    onChange={(e) => setStaffRoleKey(e.target.value as StaffRoleKey)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    {Object.values(STAFF_ROLE_PROFILES).map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {staffError && <p className="text-xs text-red-700">{staffError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewStaff(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyKey === 'new-staff'}
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                >
                  Add Staff Seat
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
            {staffAccounts.map((staff) => {
              const roleProfile = STAFF_ROLE_PROFILES[staff.staffRoleKey];
              return (
                <div
                  key={staff.id}
                  className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium text-slate-900">{staff.displayName}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-xs text-slate-700">{staff.email}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs font-medium text-blue-700">
                        {staff.isBetaTestAccount ? 'Beta Seat' : staff.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      {roleProfile.title} · {staff.assignedDuties[0]}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Dashboard role for ${staff.email}`}
                      value={staff.staffRoleKey}
                      onChange={(e) => {
                        const nextKey = e.target.value as StaffRoleKey;
                        const nextProf = STAFF_ROLE_PROFILES[nextKey];
                        void onEditStaff(staff.id, {
                          staffRoleKey: nextKey,
                          role: nextProf.title,
                          assignedDuties: nextProf.defaultDuties,
                        });
                      }}
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-800"
                    >
                      {Object.values(STAFF_ROLE_PROFILES).map((p) => (
                        <option key={p.key} value={p.key}>
                          {p.shortLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
