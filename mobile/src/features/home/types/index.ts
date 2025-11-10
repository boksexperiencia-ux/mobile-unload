// Home Management types
export interface RoomItem {
  id: string;
  name: string;
  location: string;
  quantity: number;
  category: string;
  addedDate: string;
}

export interface LostItem {
  id: string;
  name: string;
  description: string;
  lastSeenLocation: string;
  lastSeenDate: string;
  status: 'lost' | 'found';
  reportedBy: string;
}

export interface MovingTask {
  id: string;
  task: string;
  category: 'packing' | 'utilities' | 'address' | 'cleaning' | 'transportation';
  completed: boolean;
  dueDate: string;
  assignedTo?: string;
}
