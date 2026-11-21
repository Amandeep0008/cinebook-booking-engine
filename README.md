CineBook

An interactive movie ticket booking web application built with Vanilla JavaScript, featuring dynamic tiered seat pricing, a validated checkout flow, persistent bookings, and a built-in rule-based assistant (CineBot).

🔗 Live Demo: cinebook-booking-engine.vercel.app


✨ Key Features

Interactive Seat-Booking Engine: Tracks seat availability and selection state using a 2D array, with dynamic pricing across Premium, Standard, and Economy tiers.

Simulated Checkout & Validation: Includes real-time input formatting and validation for card number, expiry date, and CVV before confirming a booking.

CineBot (Rule-Based Assistant): Built-in keyword-driven chatbot that answers common booking questions with timed response delays to simulate asynchronous API behavior.

Persistent State: Saves confirmed bookings and updated seat availability in localStorage so selections persist across page reloads.

🛠️ Tech Stack

Markup & Styling: HTML5, CSS3

Logic & DOM Manipulation: Vanilla JavaScript (ES6+)

Persistence: Browser localStorage API

Deployment: Vercel

⚙️ Running Locally

No package installation or build step is required to run CineBook locally.

1. Clone the repository

git clone https://github.com/Amandeep0008/cinebook-booking-engine
cd <cinebook-repo>


2. Run the app

Open index.html directly in your browser, or run a local static server (such as the Live Server extension in VS Code):

# Optional: serve locally using npx
npx serve .


🧠 What I Learned

Modeling a theater seating layout with a 2D array to cleanly handle seat states (available, selected, booked) and tier-based pricing calculations.

Writing client-side form formatting and validation logic for payment inputs without relying on third-party libraries.

Simulating realistic asynchronous UI interactions (typing delays and state updates) for the rule-based CineBot assistant.

📄 License

This project is open source and available under the MIT License.
