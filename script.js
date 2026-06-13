const rows = ["A", "B", "C", "D", "E"];
const cols = 8;
const seatStatus = {};
let selected = [];
let totalRevenue = 0;

const grid = document.getElementById("grid");
const selectedSeatsEl = document.getElementById("selectedSeats");
const totalPriceEl = document.getElementById("totalPrice");
const totalRevenueEl = document.getElementById("totalRevenue");
const toast = document.getElementById("toast");
const bookingsSection = document.getElementById("bookingsSection");
const bookingsList = document.getElementById("bookingsList");

const modalOverlay = document.getElementById("modalOverlay");
const successOverlay = document.getElementById("successOverlay");

function getPrice(row) {
  if (row === "A" || row === "B") return 300;
  if (row === "C") return 200;
  return 150;
}

function initSeats() {
  rows.forEach((r) => {
    for (let c = 1; c <= cols; c++) {
      seatStatus[r + c] = "available";
    }
  });
}

function renderGrid() {
  grid.innerHTML = "";

  rows.forEach((r) => {
    const rowDiv = document.createElement("div");
    rowDiv.className = "row";

    const label = document.createElement("div");
    label.className = "row-label";
    label.textContent = r;
    rowDiv.appendChild(label);

    for (let c = 1; c <= cols; c++) {
      const seatId = r + c;
      const status = seatStatus[seatId];
      const btn = document.createElement("button");

      let classes = "seat ";
      if (status === "booked") {
        classes += "booked";
        btn.textContent = "✕";
      } else {
        classes += getPrice(r) === 300 ? "premium" : "available";
        btn.textContent = c;
        if (selected.includes(seatId)) classes += " selected";
      }
      btn.className = classes;
      btn.setAttribute("aria-label", `Seat ${seatId}`);
      btn.onclick = () => handleSeatClick(seatId);
      rowDiv.appendChild(btn);
    }

    grid.appendChild(rowDiv);
  });

  updateSummary();
  renderBookings();
}

function handleSeatClick(seatId) {
  const status = seatStatus[seatId];

  if (status === "booked") {
    cancelBooking(seatId);
  } else {
    if (selected.includes(seatId)) {
      selected = selected.filter((s) => s !== seatId);
    } else {
      selected.push(seatId);
    }
    renderGrid();
  }
}

function updateSummary() {
  selectedSeatsEl.textContent = selected.length ? selected.join(", ") : "—";
  const total = selected.reduce((sum, seatId) => sum + getPrice(seatId[0]), 0);
  totalPriceEl.textContent = total;
  totalRevenueEl.textContent = totalRevenue;
}

function renderBookings() {
  const booked = Object.keys(seatStatus).filter(
    (id) => seatStatus[id] === "booked",
  );

  if (booked.length === 0) {
    bookingsSection.style.display = "none";
    return;
  }

  bookingsSection.style.display = "block";
  bookingsList.innerHTML = "";

  booked.sort().forEach((seatId) => {
    const price = getPrice(seatId[0]);
    const item = document.createElement("div");
    item.className = "booking-item";
    item.innerHTML = `
      <div class="booking-info">
        <span class="booking-seat">${seatId}</span>
        <span class="booking-price">₹${price}</span>
      </div>
      <button class="cancel-btn" data-seat="${seatId}">Cancel</button>
    `;
    item.querySelector(".cancel-btn").onclick = () => cancelBooking(seatId);
    bookingsList.appendChild(item);
  });
}

function cancelBooking(seatId) {
  seatStatus[seatId] = "available";
  const price = getPrice(seatId[0]);
  totalRevenue -= price;
  showToast(`Seat ${seatId} cancelled. Refunded ₹${price}.`, "info");
  renderGrid();
}

function clearSelection() {
  if (selected.length === 0) return;
  selected = [];
  renderGrid();
  showToast("Selection cleared.", "info");
}

function showToast(text, type) {
  toast.textContent = text;
  toast.className = `toast show ${type}`;
  setTimeout(() => {
    toast.className = "toast";
  }, 2500);
}

/* ===== Payment Modal Logic ===== */

function openPaymentModal() {
  if (selected.length === 0) {
    showToast("Please select at least one seat.", "error");
    return;
  }

  const total = selected.reduce((sum, seatId) => sum + getPrice(seatId[0]), 0);
  document.getElementById("modalSeats").textContent = selected.join(", ");
  document.getElementById("modalAmount").textContent = total;
  document.getElementById("payBtnAmount").textContent = total;

  // Reset form
  document.getElementById("cardNumber").value = "";
  document.getElementById("cardExpiry").value = "";
  document.getElementById("cardCvv").value = "";
  document.getElementById("cardName").value = "";

  modalOverlay.classList.add("show");
}

function closePaymentModal() {
  modalOverlay.classList.remove("show");
}

function processPayment() {
  const cardNumber = document.getElementById("cardNumber").value.trim();
  const cardExpiry = document.getElementById("cardExpiry").value.trim();
  const cardCvv = document.getElementById("cardCvv").value.trim();
  const cardName = document.getElementById("cardName").value.trim();

  if (!cardNumber || !cardExpiry || !cardCvv || !cardName) {
    showToast("Please fill in all payment details.", "error");
    return;
  }

  if (cardNumber.replace(/\s/g, "").length < 12) {
    showToast("Please enter a valid card number.", "error");
    return;
  }

  // Simulate processing delay
  const payBtn = document.getElementById("payBtn");
  const originalText = payBtn.textContent;
  payBtn.textContent = "Processing...";
  payBtn.disabled = true;

  setTimeout(() => {
    // Confirm booking
    let bookedPrice = 0;
    const bookedSeats = [...selected];

    selected.forEach((seatId) => {
      seatStatus[seatId] = "booked";
      bookedPrice += getPrice(seatId[0]);
    });

    totalRevenue += bookedPrice;
    selected = [];

    closePaymentModal();
    payBtn.textContent = originalText;
    payBtn.disabled = false;

    document.getElementById("successDetails").textContent =
      `Seats ${bookedSeats.join(", ")} confirmed for ₹${bookedPrice}.`;
    successOverlay.classList.add("show");

    renderGrid();
  }, 1200);
}

/* ===== Card input formatting ===== */

document.getElementById("cardNumber").addEventListener("input", (e) => {
  let value = e.target.value.replace(/\D/g, "").slice(0, 16);
  value = value.replace(/(.{4})/g, "$1 ").trim();
  e.target.value = value;
});

document.getElementById("cardExpiry").addEventListener("input", (e) => {
  let value = e.target.value.replace(/\D/g, "").slice(0, 4);
  if (value.length > 2) value = value.slice(0, 2) + "/" + value.slice(2);
  e.target.value = value;
});

document.getElementById("cardCvv").addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3);
});

/* ===== Event listeners ===== */

document.getElementById("bookBtn").addEventListener("click", openPaymentModal);
document.getElementById("clearBtn").addEventListener("click", clearSelection);
document
  .getElementById("modalClose")
  .addEventListener("click", closePaymentModal);
document.getElementById("payBtn").addEventListener("click", processPayment);
document.getElementById("successClose").addEventListener("click", () => {
  successOverlay.classList.remove("show");
});

initSeats();
renderGrid();
