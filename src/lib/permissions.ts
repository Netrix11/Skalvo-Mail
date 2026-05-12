export type WorkspaceRole =
  | "owner_creator"
  | "owner_invited"
  | "admin"
  | "member"
  | "owner";

export function normalizeWorkspaceRole(role: string | null | undefined) {
  if (role === "owner") {
    return "owner_creator";
  }

  return (role || "member") as WorkspaceRole;
}

export function getDisplayRole(role: string | null | undefined) {
  const normalized = normalizeWorkspaceRole(role);

  if (normalized === "owner_creator" || normalized === "owner_invited") {
    return "Owner";
  }

  if (normalized === "admin") {
    return "Admin";
  }

  return "Member";
}

export function isOwnerRole(role: string | null | undefined) {
  const normalized = normalizeWorkspaceRole(role);
  return normalized === "owner_creator" || normalized === "owner_invited";
}

export function canCreateCampaign(role: string | null | undefined) {
  return isOwnerRole(role);
}

export function canEditCampaign(role: string | null | undefined) {
  const normalized = normalizeWorkspaceRole(role);
  return (
    normalized === "owner_creator" ||
    normalized === "owner_invited" ||
    normalized === "admin"
  );
}

export function canDeleteCampaign({
  role,
  actorProfileId,
  campaignCreatorProfileId,
}: {
  role: string | null | undefined;
  actorProfileId: string;
  campaignCreatorProfileId: string | null;
}) {
  const normalized = normalizeWorkspaceRole(role);

  if (normalized === "owner_creator") {
    return true;
  }

  return (
    normalized === "owner_invited" &&
    Boolean(campaignCreatorProfileId) &&
    campaignCreatorProfileId === actorProfileId
  );
}

export function canManageWorkspaceIdentity(role: string | null | undefined) {
  return normalizeWorkspaceRole(role) === "owner_creator";
}

export function canManageTeam(role: string | null | undefined) {
  return normalizeWorkspaceRole(role) === "owner_creator";
}

export function canUseWorkspaceTools(role: string | null | undefined) {
  return canEditCampaign(role);
}
