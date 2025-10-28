// Store types to prevent circular dependencies
export interface RootState {
  auth: any;
  budget: any;
  sharedWallet: any;
  calendar: any;
  chat: any;
  missions: any;
  family: any;
  gamification: any;
  sync: any;
}

export interface AppDispatch {
  (action: any): any;
}