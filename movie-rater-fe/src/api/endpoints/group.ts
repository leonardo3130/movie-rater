import client from '../client'
import type {
  CreateGroupRequest,
  GroupDto,
  InvitationRequestDto,
  InvitationResponseDto,
  InviteLinkDto,
  InviteLinkPreviewDto,
  JoinGroupResponseDto,
  ReceivedInvitationDto,
} from '@src/types/groups'

export function createGroup(body: CreateGroupRequest) {
  return client.post<GroupDto>('/api/groups', body).then((r) => r.data)
}

export function getGroups() {
  return client.get<GroupDto[]>('/api/groups').then((r) => r.data)
}

export function deleteGroup(id: string) {
  return client.delete<void>(`/api/groups/${id}`).then((r) => r.data)
}

export function changeGroupName(id: string, body: CreateGroupRequest) {
  return client.patch<GroupDto>(`/api/groups/${id}/change-name`, body).then((r) => r.data)
}

export function leaveGroup(id: string) {
  return client.post<void>(`/api/groups/${id}/leave`).then((r) => r.data)
}

export function removeMember(groupId: string, userId: string) {
  return client.delete<void>(`/api/groups/${groupId}/members/${userId}`).then((r) => r.data)
}

export function transferOwnership(groupId: string, userId: string) {
  return client.put<void>(`/api/groups/${groupId}/owner`, { userId }).then((r) => r.data)
}

export function inviteInGroup(body: InvitationRequestDto) {
  return client.post<InvitationResponseDto>('/api/groups/invite', body).then((r) => r.data)
}

export function getReceivedInvitations() {
  return client.get<ReceivedInvitationDto[]>('/api/groups/invitations').then((r) => r.data)
}

export function acceptInvitation(id: string) {
  return client
    .post<JoinGroupResponseDto>(`/api/groups/invitations/${id}/accept`)
    .then((r) => r.data)
}

export function declineInvitation(id: string) {
  return client.post<void>(`/api/groups/invitations/${id}/decline`).then((r) => r.data)
}

export function cancelInvitation(id: string) {
  return client.delete<void>(`/api/groups/invitations/${id}`).then((r) => r.data)
}

/** Null when the group has no link that still works (the API answers 204). */
export function getInviteLink(groupId: string) {
  return client
    .get<InviteLinkDto | ''>(`/api/groups/${groupId}/invite-link`)
    .then((r) => r.data || null)
}

export function createInviteLink(groupId: string, regenerate: boolean) {
  return client
    .post<InviteLinkDto>(`/api/groups/${groupId}/invite-link`, { regenerate })
    .then((r) => r.data)
}

export function disableInviteLink(groupId: string) {
  return client.delete<void>(`/api/groups/${groupId}/invite-link`).then((r) => r.data)
}

export function previewInviteLink(token: string) {
  return client
    .post<InviteLinkPreviewDto>('/api/groups/join/preview', { token })
    .then((r) => r.data)
}

export function joinGroup(token: string) {
  return client.post<JoinGroupResponseDto>('/api/groups/join', { token }).then((r) => r.data)
}
