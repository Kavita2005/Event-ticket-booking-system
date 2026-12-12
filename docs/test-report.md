# Test report

Generated on 2026-12-12 13:56 UTC with Node v22.23.5. Reproduce with `npm run test:coverage` in each folder.

## backend

```text
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > stores a confirmed booking and reduces the seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects 0 tickets without touching seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects -1 tickets without touching seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects 1.5 tickets without touching seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects "2" tickets without touching seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects null tickets without touching seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects undefined tickets without touching seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than there are seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses once the event has started (2030-02-01T18:00:00.000Z)
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses once the event has started (2030-03-01T00:00:00.000Z)
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires a token
 ✓ tests/bookings.test.ts > GET /api/bookings/me > returns only the caller's bookings, newest first
 ✓ tests/bookings.test.ts > GET /api/bookings/me > keeps the price paid even after the ticket price changes
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its seats
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot be done twice
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is forbidden for another user
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is forbidden for an admin
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > is refused once the event has started
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking
 ✓ tests/bookings.test.ts > deleting an event that has bookings > cancels bookings for an upcoming event but keeps the records
 ✓ tests/bookings.test.ts > deleting an event that has bookings > leaves bookings for a past event as they were
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > changes only the supplied fields
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > allows an event to keep its own code
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > rejects another event's code and leaves the event unchanged
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > rejects {}
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > rejects {"ticketPrice":-10}
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > rejects {"category":"circus"}
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > returns 404 for an unknown or malformed id
 ✓ tests/eventManagement.test.ts > PUT /api/events/:id > forbids regular users
 ✓ tests/eventManagement.test.ts > DELETE /api/events/:id > removes the event from listings and frees its code
 ✓ tests/eventManagement.test.ts > DELETE /api/events/:id > returns 404 when the event is already gone
 ✓ tests/eventManagement.test.ts > DELETE /api/events/:id > forbids regular users
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > increases the seats available
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > rejects a seat count of 0
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > rejects a seat count of -5
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > rejects a seat count of 1.5
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > rejects a seat count of "10"
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > rejects a seat count of undefined
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event
 ✓ tests/eventManagement.test.ts > POST /api/events/:id/add-seats > forbids regular users
 ✓ tests/events.test.ts > POST /api/events > lets an admin add an event
 ✓ tests/events.test.ts > POST /api/events > requires a token
 ✓ tests/events.test.ts > POST /api/events > rejects a forged token
 ✓ tests/events.test.ts > POST /api/events > forbids regular users
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code regardless of case
 ✓ tests/events.test.ts > POST /api/events > rejects a blank name
 ✓ tests/events.test.ts > POST /api/events > rejects a blank code
 ✓ tests/events.test.ts > POST /api/events > rejects an unknown category
 ✓ tests/events.test.ts > POST /api/events > rejects an unparseable date
 ✓ tests/events.test.ts > POST /api/events > rejects a date without a time zone
 ✓ tests/events.test.ts > POST /api/events > rejects a negative price
 ✓ tests/events.test.ts > POST /api/events > rejects a price with fractions of a paisa
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats
 ✓ tests/events.test.ts > POST /api/events > rejects negative seats
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first
 ✓ tests/events.test.ts > GET /api/events > requires a token
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a regular user and returns a token
 ✓ tests/auth.test.ts > POST /api/auth/register > never stores the password in plain text
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an email that is already registered, ignoring case
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a missing name
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a malformed email
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a short password
 ✓ tests/auth.test.ts > POST /api/auth/register > ignores a role sent by the client
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a body that is not valid JSON
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a token for correct credentials
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a wrong password with the same message
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects an unknown email with the same message
 ✓ tests/search.test.ts > GET /api/events/search > matches part of a name, ignoring case
 ✓ tests/search.test.ts > GET /api/events/search > matches part of a venue
 ✓ tests/search.test.ts > GET /api/events/search > filters by category
 ✓ tests/search.test.ts > GET /api/events/search > treats a date-only range as including both days in full
 ✓ tests/search.test.ts > GET /api/events/search > includes past events only when the date range asks for them
 ✓ tests/search.test.ts > GET /api/events/search > filters by an inclusive price range
 ✓ tests/search.test.ts > GET /api/events/search > combines filters
 ✓ tests/search.test.ts > GET /api/events/search > returns upcoming events when no filter is given, ignoring blank values
 ✓ tests/search.test.ts > GET /api/events/search > treats wildcard characters literally
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"category":"circus"}
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"minPrice":"cheap"}
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"from":"yesterday"}
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"minPrice":"900","maxPrice":"100"}
 ✓ tests/search.test.ts > GET /api/events/search > rejects {"from":"2030-05-01","to":"2030-04-01"}
 Test Files  5 passed (5)
      Tests  83 passed (83)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   94.98 |    83.33 |   94.84 |   95.17 |                   
 src               |      78 |    33.33 |   68.75 |   76.92 |                   
  app.ts           |   93.33 |        0 |      50 |   93.33 | 25                
  config.ts        |       0 |        0 |       0 |       0 | 3-16              
  validation.ts    |     100 |    83.33 |     100 |     100 | 6                 
 src/http          |    90.9 |    93.75 |     100 |   89.47 |                   
  errorHandler.ts  |   71.42 |       75 |     100 |   71.42 | 11-12             
 src/http/routes   |     100 |     90.9 |     100 |     100 |                   
  eventSchemas.ts  |     100 |     90.9 |     100 |     100 | 31                
 src/repositories  |     100 |    91.66 |     100 |     100 |                   
  ...Repository.ts |     100 |       90 |     100 |     100 | 45                
 src/services      |     100 |    94.44 |     100 |     100 |                   
  ...ingService.ts |     100 |    93.75 |     100 |     100 | 24                
  eventService.ts  |     100 |    92.85 |     100 |     100 | 26                
-------------------|---------|----------|---------|---------|-------------------
```

## frontend

```text
 ✓ tests/auth.test.tsx > authentication > sends visitors to the login form
 ✓ tests/auth.test.tsx > authentication > logs in and shows the events page
 ✓ tests/auth.test.tsx > authentication > registers a new account
 ✓ tests/auth.test.tsx > authentication > shows the server error when login fails
 ✓ tests/auth.test.tsx > authentication > returns to the login form when the token has expired
 ✓ tests/auth.test.tsx > authentication > logs out
 ✓ tests/admin.test.tsx > admin tools > are hidden from regular users
 ✓ tests/admin.test.tsx > admin tools > adds an event
 ✓ tests/admin.test.tsx > admin tools > updates an event without resending its seat count
 ✓ tests/admin.test.tsx > admin tools > adds seats
 ✓ tests/admin.test.tsx > admin tools > deletes an event after confirmation
 ✓ tests/events.test.tsx > events page > shows each upcoming event with its details
 ✓ tests/events.test.tsx > events page > disables booking when the event is sold out
 ✓ tests/events.test.tsx > events page > disables booking when the event is already started
 ✓ tests/events.test.tsx > events page > books the chosen number of tickets and refreshes the seats
 ✓ tests/events.test.tsx > events page > keeps the dialog open and explains a rejected booking
 ✓ tests/events.test.tsx > events page > searches with the chosen filters and can reset them
 ✓ tests/bookings.test.tsx > my bookings > offers cancellation only where it is still possible
 ✓ tests/bookings.test.tsx > my bookings > cancels a booking after confirmation
 ✓ tests/bookings.test.tsx > my bookings > invites a user with no bookings to browse events
 Test Files  4 passed (4)
      Tests  20 passed (20)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   96.28 |    93.79 |   94.39 |   98.13 |                   
 src/api           |    93.1 |    94.11 |   86.66 |   95.83 |                   
  client.ts        |    93.1 |    94.11 |   86.66 |   95.83 | 45                
 src/auth          |   89.47 |       75 |     100 |   94.44 |                   
  AuthContext.tsx  |   89.47 |       75 |     100 |   94.44 | 19                
 src/components    |   98.75 |    84.37 |     100 |     100 |                   
  EventCard.tsx    |     100 |       75 |     100 |     100 | 44                
  ...chFilters.tsx |   94.73 |       50 |     100 |     100 | 10-25             
  ui.tsx           |     100 |    83.33 |     100 |     100 | 53                
 src/lib           |   95.34 |       90 |      90 |     100 |                   
  format.ts        |     100 |       50 |     100 |     100 | 8                 
  hooks.ts         |   93.54 |      100 |   86.66 |     100 |                   
 src/pages         |   96.77 |      100 |    93.1 |   96.66 |                   
  BookingsPage.tsx |   93.33 |      100 |   83.33 |   93.33 | 64                
  EventsPage.tsx   |   93.75 |      100 |   83.33 |   93.75 | 53                
-------------------|---------|----------|---------|---------|-------------------
```
