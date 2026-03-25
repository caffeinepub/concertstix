import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface EventInput {
    title: string;
    venue: string;
    city: string;
    date: string;
    description: string;
    ticketsAvailable: bigint;
    price: bigint;
    bannerImageId?: ExternalBlob;
}
export interface TicketPurchaseInput {
    eventId: EventId;
    quantity: bigint;
}
export type EventId = bigint;
export interface Event {
    title: string;
    venue: string;
    city: string;
    date: string;
    description: string;
    ticketsAvailable: bigint;
    price: bigint;
    bannerImageId?: ExternalBlob;
    ticketsSold: bigint;
}
export interface Ticket {
    id: TicketId;
    eventId: EventId;
    quantity: bigint;
    buyer: Principal;
}
export type TicketId = bigint;
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    _initializeAccessControlWithSecret(userSecret: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createEvent(input: EventInput): Promise<EventId>;
    deleteEvent(eventId: EventId): Promise<void>;
    getAllEvents(): Promise<Array<[EventId, Event]>>;
    getCallerTickets(): Promise<Array<Ticket>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEvent(eventId: EventId): Promise<Event>;
    getEventsByCity(city: string): Promise<Array<[EventId, Event]>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    purchaseTickets(input: TicketPurchaseInput): Promise<TicketId>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateEvent(eventId: EventId, input: EventInput): Promise<void>;
}
