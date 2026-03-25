import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { EventId, EventInput } from "../backend";
import { useActor } from "./useActor";

export function useAllEvents(city?: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["all-events", city],
    queryFn: async () => {
      if (!actor) return [];
      if (city && city !== "all") {
        return actor.getEventsByCity(city);
      }
      return actor.getAllEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEvent(eventId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["event", eventId?.toString()],
    queryFn: async () => {
      if (!actor || eventId === null) return null;
      return actor.getEvent(eventId);
    },
    enabled: !!actor && !isFetching && eventId !== null,
  });
}

export function useCallerTickets() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["caller-tickets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerTickets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isCallerAdmin();
      } catch {
        return false;
      }
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function useInitializeAdmin() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (secret: string) => {
      if (!actor) throw new Error("Not connected");
      await actor._initializeAccessControlWithSecret(secret);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["is-admin"] });
    },
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile({ name });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function usePurchaseTickets() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      eventId,
      quantity,
    }: { eventId: bigint; quantity: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.purchaseTickets({ eventId, quantity });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-events"] });
      qc.invalidateQueries({ queryKey: ["caller-tickets"] });
      qc.invalidateQueries({ queryKey: ["event"] });
    },
  });
}

export function useCreateEvent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: EventInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.createEvent(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-events"] });
    },
  });
}

export function useUpdateEvent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      eventId,
      input,
    }: { eventId: EventId; input: EventInput }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateEvent(eventId, input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-events"] });
      qc.invalidateQueries({ queryKey: ["event"] });
    },
  });
}

export function useDeleteEvent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteEvent(eventId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-events"] });
    },
  });
}
