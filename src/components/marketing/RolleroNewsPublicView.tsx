import { ROLLERO_NEWS_ASSET_ID } from '../../data/rolleroPortfolio';
import { ClientAccount, OverseenAsset, UserAccessLevel } from '../../types/governance';
import { resolveNewsAccessPolicy } from '../../utils/accessControl';
import { RolleroNewsPortal } from '../news/RolleroNewsPortal';

interface RolleroNewsPublicViewProps {
  isSignedIn: boolean;
  userEmail: string;
  userLevel: UserAccessLevel | null;
  overseenAssets: OverseenAsset[];
  clientAccounts: ClientAccount[];
  clientEntitlements: ClientAccount[];
  onOpenPortalForNews?: () => void;
  onOpenPortal?: () => void;
  onOpenOnboarding: () => void;
}

export function RolleroNewsPublicView({
  isSignedIn,
  userEmail,
  userLevel,
  overseenAssets,
  clientAccounts,
  clientEntitlements,
  onOpenOnboarding,
}: RolleroNewsPublicViewProps) {
  const newsAsset = overseenAssets.find((a) => a.entityId === ROLLERO_NEWS_ASSET_ID);

  if (isSignedIn && userLevel === 'level-1-governing') {
    const staffPolicy = resolveNewsAccessPolicy({
      userLevel: 'level-1-governing',
      assetConnectionStatus: newsAsset?.connectionStatus,
    });
    const newsReaders = clientAccounts.filter((c) => c.assetId === ROLLERO_NEWS_ASSET_ID);

    return (
      <RolleroNewsPortal
        accessLevel="level-1-staff"
        userEmail={userEmail}
        roleLabel={staffPolicy.roleLabel}
        canEditEditorial={staffPolicy.canEditEditorial}
        enabledModules={staffPolicy.enabledModules}
        connectionStatus={newsAsset?.connectionStatus ?? 'Connected'}
        provisionedReaderCount={newsReaders.length}
        embedMode="standalone"
        stickyHeaderOffsetClass="top-16"
        showAds={true}
        onOpenOnboarding={onOpenOnboarding}
      />
    );
  }

  if (isSignedIn && userLevel === 'level-2-client') {
    const clientSeat = clientEntitlements.find((c) => c.assetId === ROLLERO_NEWS_ASSET_ID);
    const clientPolicy = clientSeat
      ? resolveNewsAccessPolicy({
          userLevel: 'level-2-client',
          clientStatus: clientSeat.status,
          clientRoleKey: clientSeat.clientRoleKey,
          clientModules: clientSeat.enabledModules,
          assetConnectionStatus: newsAsset?.connectionStatus,
        })
      : null;

    if (clientSeat && clientPolicy?.allowed && clientPolicy.canEditEditorial) {
      return (
        <RolleroNewsPortal
          accessLevel="level-2-client"
          userEmail={clientSeat.clientEmail}
          roleLabel={clientPolicy.roleLabel}
          organizationName={clientSeat.organizationName}
          canEditEditorial={true}
          enabledModules={clientPolicy.enabledModules}
          connectionStatus={newsAsset?.connectionStatus ?? 'Connected'}
          embedMode="standalone"
          stickyHeaderOffsetClass="top-16"
          showAds={true}
        />
      );
    }
  }

  const publicPolicy = resolveNewsAccessPolicy({
    userLevel: null,
    allowPublicFree: true,
  });

  return (
    <RolleroNewsPortal
      accessLevel="public-free"
      userEmail={userEmail}
      roleLabel={publicPolicy.roleLabel}
      canEditEditorial={publicPolicy.canEditEditorial}
      enabledModules={publicPolicy.enabledModules}
      embedMode="standalone"
      stickyHeaderOffsetClass="top-16"
      showAds={true}
    />
  );
}
