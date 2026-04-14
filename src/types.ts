export type Screen = 'explore' | 'group-orders' | 'nutrition' | 'finalize';

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  calories: number;
  image: string;
  category: string;
  tags: string[];
}

export interface Participant {
  id: string;
  name: string;
  avatar: string;
  items: string[]; // IDs of FoodItem
}

export interface GroupOrder {
  id: string;
  sessionCode: string;
  restaurantName: string;
  participants: Participant[];
  status: 'active' | 'locked' | 'completed';
}
