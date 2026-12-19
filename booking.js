// The browser and the Node tests share the same seat and checkout rules.
const Booking = (() => {
  const prices = { A: 300, B: 300, C: 200, D: 150, E: 150 };
  const seats = Object.keys(prices).flatMap(row =>
    Array.from({ length: 8 }, (_, index) => row + (index + 1))
  );
  const holdTime = 5 * 60 * 1000;
  const price = seat => prices[seat[0]];
  const total = selection => selection.reduce((sum, seat) => sum + price(seat), 0);

  function restore(raw, now) {
    const saved = raw === null ? {} : JSON.parse(raw);
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      throw new Error("Invalid booking data");
    }
    const state = {};
    for (const seat of seats) {
      const entry = saved[seat];
      if (!entry || typeof entry.id !== "string" || !entry.id) continue;
      const { status, id, until } = entry;
      if (status === "booked") state[seat] = { status, id };
      if (status === "held" && Number.isFinite(until) && until > now) {
        state[seat] = { status, id, until };
      }
    }
    return state;
  }

  // Check the whole selection before changing any seat.
  function hold(state, selection, id, now) {
    if (!selection.length || new Set(selection).size !== selection.length ||
        selection.some(seat => !seats.includes(seat) || state[seat])) return false;
    for (const seat of selection) {
      state[seat] = { status: "held", id, until: now + holdTime };
    }
    return true;
  }

  function owns(state, selection, id, now) {
    return selection.length > 0 && selection.every(seat => {
      const entry = state[seat];
      return entry?.status === "held" && entry.id === id && entry.until > now;
    });
  }

  function confirm(state, selection, id, now) {
    if (!owns(state, selection, id, now)) return false;
    for (const seat of selection) state[seat] = { status: "booked", id };
    return true;
  }

  function release(state, id) {
    for (const seat of seats) {
      if (state[seat]?.status === "held" && state[seat].id === id) delete state[seat];
    }
    return true;
  }

  function cancel(state, seat, id) {
    if (state[seat]?.status !== "booked" || state[seat].id !== id) return false;
    delete state[seat];
    return true;
  }

  return { prices, seats, price, total, restore, holdTime, hold, owns, confirm, release, cancel };
})();

if (typeof module !== "undefined") module.exports = Booking;
