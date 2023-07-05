export interface InviteTaskProgressBody {
  inviteCode: string;
  description: string;
  inviteCount: number;
  scorePercentage: number;
  invitedInvestorIds: number[];
}
