export interface TripParticipant {
  // Backend returns `id` for the participant record; frontend uses `participantId` as the canonical name.
  participantId: number;
  id?: number; // keep optional original field if present
  tripId: number;
  userId: number;
  // User details may not always be included with the participant payload from the backend.
  userName?: string;
  userEmail?: string;
  role?: string | null;
  joinedDate?: string;
  isOwner?: boolean;
}

export interface SharedExpenseSplit {
  participantId: number;
  amount: number;
}

export interface CreateSharedExpenseDto {
  tripId: number;
  description: string;
  amount: number;
  currency: string;
  categoryId: number;
  expenseDate: string;
  paidByParticipantId: number; // Updated to match backend
  splitWithParticipantIds: number[]; // Updated to match backend
  splitEvenly: boolean;
  customSplits?: Record<string, number>; // participant ID as key, amount as value
}