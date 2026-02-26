
export enum Role {
  ADMIN = 'ADMIN',
  SUPERVISOR = 'SUPERVISOR',
  WELDER = 'WELDER',
  FITTER = 'FITTER',
  PAINTER = 'PAINTER',
  PIPE_CUTTER = 'PIPE_CUTTER',
  STOVE_MAKER = 'STOVE_MAKER',
  GEYSER_STOVE_MAKER = 'GEYSER_STOVE_MAKER',
  MOLDER = 'MOLDER',
  ELECTRICIAN = 'ELECTRICIAN'
}

export enum ProductionStage {
  NONE = 'NONE',
  WELDING_COMPLETED = 'WELDING_COMPLETED',
  FITTING_COMPLETED = 'FITTING_COMPLETED',
  PAINTING_COMPLETED = 'PAINTING_COMPLETED',
  PIPE_CUTTING_COMPLETED = 'PIPE_CUTTING_COMPLETED',
  STOVE_MAKING_COMPLETED = 'STOVE_MAKING_COMPLETED',
  GEYSER_STOVE_MAKING_COMPLETED = 'GEYSER_STOVE_MAKING_COMPLETED',
  MOLDING_COMPLETED = 'MOLDING_COMPLETED',
  ELECTRICAL_COMPLETED = 'ELECTRICAL_COMPLETED'
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: Role;
  barcodeId: string;
  fullName: string;
  isActive: boolean;
  createdAt: number;
}

export type ProductType = 'GEYSER' | 'WASHING_MACHINE' | 'DRYER' | 'AIR_COOLER' | 'TOASTER';

export interface ProductModel {
  id: string;
  name: string;
  type: ProductType;
  weldingPrice: number;
  fittingPrice: number;
  paintingPrice: number;
  pipeCuttingPrice: number;
  stoveMakingPrice: number;
  geyserStoveMakingPrice: number;
  moldingPrice: number;
  electricianPrice: number;
}

export interface Unit {
  id: string;
  barcode: string;
  modelId: string;
  currentStage: ProductionStage;
  lastWorkerId?: string;
  updatedAt: number;
}

export interface ProductionLog {
  id: string;
  unitId: string;
  workerId: string;
  role: Role;
  stage: ProductionStage;
  modelId: string;
  quantity: number;
  wageEarned: number;
  timestamp: number;
}

export interface WithdrawalLog {
  id: string;
  workerId: string;
  supervisorId: string;
  amount: number;
  timestamp: number;
}

export interface MonthlyArchive {
  id: string;
  month: number;
  year: number;
  finalizedAt: number;
  totalPayout: number;
  workerSummaries: {
    workerId: string;
    workerName: string;
    role: Role;
    totalUnits: number;
    totalEarnings: number;
    dailyBreakdown: { date: string, count: number, earnings: number }[];
  }[];
}

export interface AppState {
  users: User[];
  models: ProductModel[];
  units: Unit[];
  logs: ProductionLog[];
  withdrawals: WithdrawalLog[];
  archives: MonthlyArchive[];
  currentUser: User | null;
  theme: 'light' | 'dark';
  masterPin: string;
  lastSync: number;
}
