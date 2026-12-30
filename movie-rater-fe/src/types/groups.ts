import type { UserResponse } from './auth'

export type GroupRole = 'Owner' | 'Member'

export interface CreateGroupRequest {
  groupName: string
}

export interface GroupMemberDto extends UserResponse {
  role: GroupRole
}

/** An invitation as the members of the group see it. */
export interface PendingInvitationDto {
  id: string
  inviteeUsername: string
  inviterUserId: string
  inviterUsername: string
  expiresAt: string
}

export interface GroupDto {
  id: string
  name: string
  createdAt: string
  watchSessionCount: number
  users: GroupMemberDto[]
  pendingInvitations: PendingInvitationDto[]
}

/** An invitation as the invited person sees it. */
export interface ReceivedInvitationDto {
  id: string
  groupId: string
  groupName: string
  inviterUsername: string
  memberCount: number
  expiresAt: string
}

export interface InvitationRequestDto {
  groupId: string
  inviteeUsername: string
}

export interface InvitationResponseDto {
  invitationId: string
  expiresAt: string
}

export interface JoinGroupResponseDto {
  groupId: string
}

export interface InviteLinkDto {
  token: string
  expiresAt: string
}

export interface InviteLinkPreviewDto {
  groupName: string
  inviterUsername: string
  memberCount: number
  /** Set only when the caller already belongs to the group */
  joinedGroupId: string | null
}

export interface UserSuggestionDto {
  id: string
  username: string
  profilePictureUrl?: string | null
}
