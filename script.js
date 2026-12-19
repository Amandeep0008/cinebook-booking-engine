const $ = id => document.getElementById(id);
const key = "cinebook:screen3:1930:v1";
const buttons = new Map();
const selected = new Set();
const checkout = $("modalOverlay");
let active = null;
let busy = false;
let refreshTimer;

function notify(message, type = "info") {
  $("toast").textContent = message;
  $("toast").className = "toast show " + type;
}

function read(now) {
  return Booking.restore(localStorage.getItem(key), now);
}

// Read again inside the lock. A different tab may have written since selection.
async function change(update) {
  if (busy) return false;
  busy = true;
  $("bookBtn").disabled = $("payBtn").disabled = true;
  try {
    const write = () => {
      const now = Date.now();
      const state = read(now);
      if (!update(state, now)) {
        notify("Seat availability has changed. Please check your selection.", "error");
        return false;
      }
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    };
    return navigator.locks ? await navigator.locks.request(key, write) : write();
  } catch {
    notify("Could not save this booking. Check browser storage and try again.", "error");
    return false;
  } finally {
    busy = false;
    $("payBtn").disabled = false;
  }
}

function buildGrid() {
  for (const [row, price] of Object.entries(Booking.prices)) {
    const line = document.createElement("div");
    line.className = "row";
    const label = document.createElement("span");
    label.className = "row-label";
    label.textContent = row;
    line.append(label);
    for (const seat of Booking.seats.filter(seat => seat[0] === row)) {
      const button = document.createElement("button");
      button.onclick = () => {
        if (busy || active) return;
        if (selected.has(seat)) selected.delete(seat);
        else selected.add(seat);
        notify("");
        refresh();
      };
      buttons.set(seat, button);
      line.append(button);
    }
    const amount = document.createElement("span");
    amount.className = "row-price";
    amount.textContent = "₹" + price;
    line.append(amount);
    $("grid").append(line);
  }
}

function renderBookings(state, booked) {
  $("bookingsSection").style.display = booked.length ? "block" : "none";
  $("bookingsList").replaceChildren();
  for (const seat of booked) {
    const item = document.createElement("div");
    item.className = "booking-item";
    item.textContent = "Seat " + seat + " · ₹" + Booking.price(seat);
    const cancel = document.createElement("button");
    cancel.className = "cancel-btn";
    cancel.textContent = "Cancel";
    cancel.setAttribute("aria-label", "Cancel seat " + seat);
    cancel.onclick = async () => {
      if (!window.confirm("Cancel seat " + seat + "?")) return;
      if (await change(current => Booking.cancel(current, seat, state[seat].id))) {
        notify("Seat " + seat + " cancelled.", "success");
      }
      refresh();
    };
    item.append(cancel);
    $("bookingsList").append(item);
  }
}

function refresh() {
  if (busy) return;
  clearTimeout(refreshTimer);
  const now = Date.now();
  let state;
  try {
    state = read(now);
  } catch {
    $("bookBtn").disabled = $("payBtn").disabled = true;
    notify("Cannot read saved bookings. Check this site's browser storage.", "error");
    return;
  }

  if (active && !Booking.owns(state, active.seats, active.id, now)) {
    active = null;
    checkout.close();
    notify("Your hold ended. Please choose your seats again.", "error");
  }
  let nextExpiry = Infinity;
  const booked = [];
  for (const [seat, button] of buttons) {
    const entry = state[seat];
    if (entry && selected.delete(seat)) notify(seat + " is no longer available.");
    if (entry?.status === "booked") booked.push(seat);
    if (entry?.status === "held") nextExpiry = Math.min(nextExpiry, entry.until);
    const tier = Booking.price(seat) === 300 ? "premium" : "available";
    const status = entry?.status || (selected.has(seat) ? "selected" : tier);
    button.className = "seat " + status;
    button.textContent = status === "booked" ? "✕" : seat[1];
    button.disabled = Boolean(entry);
    button.setAttribute("aria-pressed", selected.has(seat));
    button.setAttribute("aria-label", "Seat " + seat + ", ₹" + Booking.price(seat) + ", " + status);
  }
  if (Number.isFinite(nextExpiry)) refreshTimer = setTimeout(refresh, nextExpiry - now);
  $("selectedSeats").textContent = [...selected].join(", ") || "—";
  $("totalPrice").textContent = Booking.total([...selected]);
  $("totalRevenue").textContent = Booking.total(booked);
  $("clearBtn").disabled = $("bookBtn").disabled = !selected.size;
  $("payBtn").disabled = !active;
  renderBookings(state, booked);
}

$("clearBtn").onclick = () => {
  if (busy) return;
  selected.clear();
  notify("");
  refresh();
};

function tick() {
  if (!active) return;
  const left = Math.max(0, Math.ceil((active.until - Date.now()) / 1000));
  $("timeLeft").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  if (!left) refresh();
}

$("bookBtn").onclick = async () => {
  const seats = [...selected];
  const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
  let until;
  if (await change((state, now) => {
    until = now + Booking.holdTime;
    return Booking.hold(state, seats, id, now);
  })) {
    active = { seats, id, until };
    selected.clear();
    $("modalSeats").textContent = seats.join(", ");
    $("modalAmount").textContent = Booking.total(seats);
    notify("");
    tick();
    checkout.showModal();
  }
  refresh();
};

async function closeCheckout() {
  if (busy || !active) return;
  const { seats, id } = active;
  if (await change(state => Booking.release(state, id))) {
    for (const seat of seats) selected.add(seat);
  }
  active = null;
  checkout.close();
  refresh();
}

$("modalClose").onclick = closeCheckout;
checkout.oncancel = event => {
  event.preventDefault();
  closeCheckout();
};

$("payBtn").onclick = async () => {
  if (!active || busy) return;
  const { seats, id } = active;
  if (await change((state, now) => Booking.confirm(state, seats, id, now))) {
    active = null;
    checkout.close();
    $("successDetails").textContent = seats.join(", ") + " · ₹" + Booking.total(seats);
    $("successOverlay").showModal();
  } else {
    notify("Could not confirm. Close checkout and check seat availability.", "error");
  }
  refresh();
};

$("successClose").onclick = () => $("successOverlay").close();
window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) refresh();
});
window.addEventListener("pageshow", refresh);
setInterval(tick, 1000);
buildGrid();
refresh();
