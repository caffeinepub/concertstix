export interface SampleEvent {
  id: bigint;
  title: string;
  date: bigint;
  description: string;
  isActive: boolean;
  soldTickets: bigint;
  imageUrl: string;
  category: string;
  totalTickets: bigint;
  price: bigint;
  location: string;
  createdAt: bigint;
}

const now = BigInt(Date.now()) * BigInt(1_000_000);
const day = BigInt(86_400_000_000_000);

export { now, day };

export const sampleEvents: SampleEvent[] = [];
