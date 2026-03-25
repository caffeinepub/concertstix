import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

// Specify the data migration function in with-clause

actor {
  // Authorization module usage
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Storage module usage
  include MixinStorage();

  // Persistent data
  // Type definitions
  type EventId = Nat;
  type TicketId = Nat;

  public type Event = {
    title : Text;
    description : Text;
    date : Text;
    venue : Text;
    city : Text;
    price : Nat;
    ticketsAvailable : Nat;
    ticketsSold : Nat;
    bannerImageId : ?Storage.ExternalBlob;
  };

  public type EventInput = {
    title : Text;
    description : Text;
    date : Text;
    venue : Text;
    city : Text;
    price : Nat;
    ticketsAvailable : Nat;
    bannerImageId : ?Storage.ExternalBlob;
  };

  public type Ticket = {
    id : TicketId;
    eventId : EventId;
    buyer : Principal;
    quantity : Nat;
  };

  public type TicketPurchaseInput = {
    eventId : EventId;
    quantity : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  // Persistent storage
  var nextEventId = 1;
  var nextTicketId = 1;

  let events = Map.empty<EventId, Event>();
  let tickets = Map.empty<TicketId, Ticket>();
  let userTickets = Map.empty<Principal, [TicketId]>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin-only functions
  public shared ({ caller }) func createEvent(input : EventInput) : async EventId {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create events");
    };

    let event : Event = {
      input with
      ticketsSold = 0;
    };
    events.add(nextEventId, event);
    let eventId = nextEventId;
    nextEventId += 1;
    eventId;
  };

  public shared ({ caller }) func updateEvent(eventId : EventId, input : EventInput) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update events");
    };

    switch (events.get(eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?existingEvent) {
        let updatedEvent : Event = {
          input with
          ticketsSold = existingEvent.ticketsSold;
        };
        events.add(eventId, updatedEvent);
      };
    };
  };

  public shared ({ caller }) func deleteEvent(eventId : EventId) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete events");
    };

    if (not events.containsKey(eventId)) {
      Runtime.trap("Event does not exist");
    };
    events.remove(eventId);
  };

  // Public functions (no authorization required - accessible to guests)
  public query func getAllEvents() : async [(EventId, Event)] {
    events.entries().toArray();
  };

  public query func getEvent(eventId : EventId) : async Event {
    switch (events.get(eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) { event };
    };
  };

  public query func getEventsByCity(city : Text) : async [(EventId, Event)] {
    events.entries().toArray().filter(func((id, e)) { e.city == city });
  };

  // User-only functions
  public query ({ caller }) func getCallerTickets() : async [Ticket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tickets");
    };

    switch (userTickets.get(caller)) {
      case (null) { [] };
      case (?ticketIds) {
        ticketIds.map(
          func(ticketId) {
            switch (tickets.get(ticketId)) {
              case (null) { Runtime.trap("Ticket not found") };
              case (?ticket) { ticket };
            };
          }
        );
      };
    };
  };

  // Ticket purchase
  public shared ({ caller }) func purchaseTickets(input : TicketPurchaseInput) : async TicketId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can purchase tickets");
    };

    if (input.quantity == 0) {
      Runtime.trap("Quantity must be greater than 0");
    };

    switch (events.get(input.eventId)) {
      case (null) { Runtime.trap("Event not found") };
      case (?event) {
        if (event.ticketsAvailable < input.quantity) {
          Runtime.trap("Not enough tickets available");
        };

        // Ticket creation
        let ticketId = nextTicketId;
        let ticket : Ticket = {
          id = ticketId;
          eventId = input.eventId;
          buyer = caller;
          quantity = input.quantity;
        };
        tickets.add(ticketId, ticket);

        switch (userTickets.get(caller)) {
          case (null) { userTickets.add(caller, [ticketId]) };
          case (?existing) { userTickets.add(caller, existing.concat([ticketId])) };
        };

        nextTicketId += 1;

        // Update event's ticketsSold and ticketsAvailable
        let updatedEvent : Event = {
          event with
          ticketsSold = event.ticketsSold + input.quantity;
          ticketsAvailable = event.ticketsAvailable - input.quantity;
        };
        events.add(input.eventId, updatedEvent);

        ticketId;
      };
    };
  };
};
