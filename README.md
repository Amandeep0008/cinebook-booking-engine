# CineBook

[Open CineBook](https://cinebook-booking-engine.vercel.app/) to try a 40-seat movie booking demo built with HTML, CSS and JavaScript. No account or card details are required.

## Try it

1. Pick A1, C1 and E1. The three prices add up to ₹650.
2. Choose **Review booking**. The seats are held for five minutes. Open another tab in the same browser profile to see the hold.
3. Close the dialog to release the hold, or confirm and refresh the page. Confirmed seats remain booked.
4. Cancel an individual seat under **Bookings on this browser**. The booked value updates in both tabs.

## Run locally

From the repository root, start a static server. For example, with Python installed, run the following command and open [localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000
```

With Node.js 22 or later, run `node --test booking.test.js`. No packages are needed. Tests cover seat prices, overlapping selections, expiry, restoration and cancellation.

## How it works

- `booking.js` defines the three row prices, validates saved seats and checks the entire selection before creating or confirming a hold.
- `script.js` updates the seat map and totals. It saves bookings and timed holds in localStorage. Closing the page during checkout leaves the seats held until the timer expires.
- Tabs on the same origin listen for storage changes. Where Web Locks are available, a lock serializes changes across tabs. Other browsers recheck the saved state, but simultaneous writes can still race.
- This simulation uses a single show and one browser profile. Clearing site data removes the bookings. A shared reservation service with a database transaction would be needed to coordinate different devices. No payments are taken.

`MovieTicketBooking.java` is a separate console exercise. The web app runs independently.
