let selectedBus = {};

let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

const buses = [
  { name: "Kingdom Express", type: "Sleeper", ac: false, price: 500, time: "05:41 - 07:41" },
  { name: "Royal Travels", type: "Seater", ac: true, price: 700, time: "06:13 - 11:13" },
  { name: "City Express", type: "Sleeper", ac: true, price: 600, time: "06:45 - 09:45" }
];

const list = document.getElementById("busList");
const price = document.getElementById("price");
const priceValue = document.getElementById("priceValue");
const ac = document.getElementById("ac");
const sleeper = document.getElementById("sleeper");

function showBuses() {
  list.innerHTML = "";
  let max = price.value;

  buses.forEach(bus => {
    if (bus.price > max) return;
    if (ac.checked && !bus.ac) return;
    if (sleeper.checked && bus.type !== "Sleeper") return;

    list.innerHTML += `
      <div class="bus-card">
        <div>
          <div class="bus-name">${bus.name}</div>
          <div class="bus-type">${bus.type} | ${bus.time}</div>
        </div>
        <div>
          <div class="price">₹ ${bus.price}</div>
          <button class="btn" onclick='openSeats(${bus.price}, "${bus.name}", "${bus.time}")'>Show Seat</button>
        </div>
      </div>
    `;
  });
}

price.oninput = () => {
  priceValue.innerText = price.value;
  showBuses();
};

ac.onchange = showBuses;
sleeper.onchange = showBuses;

showBuses();


let bookedSeats = [];   // already booked
let ladiesSeats = [];    // ladies seats

function openSeats(price, name, time) {
    selectedBus.name = name;
    selectedBus.time = time;
    selectedBus.route = "Delhi → Jaipur";   // you can make this dynamic later
    selectedBus.date = new Date().toLocaleDateString();

  seatPrice = price;
  selected = [];
  document.getElementById("seatModal").style.display = "flex";

  const seatBox = document.getElementById("seatContainer");
  let extra = 0;
  if (document.getElementById("ac").checked) extra += 200;
  if (document.getElementById("sleeper").checked) extra += 300;

seatPrice = price + extra;

  seatBox.innerHTML = "";

  for (let i = 1; i <= 20; i++) {
    let seat = document.createElement("div");
    seat.classList.add("seat");

    seat.innerText = i;

    if (bookedSeats.includes(i)) {
      seat.classList.add("booked");
    } 
    else if (ladiesSeats.includes(i)) {
      seat.classList.add("ladies");
    } 
    else {
      seat.classList.add("available");
    }

    if (!bookedSeats.includes(i)) {
      seat.onclick = () => selectSeat(seat, i);
    }

    seatBox.appendChild(seat);
  }
}


function selectSeat(seat, num) {
  if (seat.classList.contains("booked")) return;

  if (seat.classList.contains("selected")) {
    seat.classList.remove("selected");
    selected = selected.filter(s => s !== num);
  } else {
    seat.classList.add("selected");
    selected.push(num);
  }

  document.getElementById("selectedSeats").innerText = selected.join(", ");
  document.getElementById("totalPrice").innerText = selected.length * seatPrice;
}


function closeSeats() {
  document.getElementById("seatModal").style.display = "none";
  document.getElementById("seatContainer").innerHTML = "";
}


function openPassenger() {
  if (selected.length == 0) {
    alert("Please select seats");
    return;
  }

  document.getElementById("seatModal").style.display = "none";
  document.getElementById("passengerModal").style.display = "flex";
}

function closePassenger() {
  document.getElementById("passengerModal").style.display = "none";
}

function goToPayment() {
  let name = document.getElementById("pname").value;
  let age = document.getElementById("page").value;
  let mobile = document.getElementById("pmobile").value;

  if (name == "" || age == "" || mobile == "") {
    alert("Fill all details");
    return;
  }

  document.getElementById("passengerModal").style.display = "none";
  document.getElementById("paymentModal").style.display = "flex";

  document.getElementById("paySeats").innerText = selected.join(",");
  document.getElementById("payAmount").innerText = selected.length * seatPrice;
}

function closePayment() {
  document.getElementById("paymentModal").style.display = "none";
}


function payNow() {
  let name = document.getElementById("pname").value;
  let mobile = document.getElementById("pmobile").value;

  if (name === "" || mobile === "") {
    alert("Passenger details missing");
    return;
  }

  let seats = selected.join(",");
  let total = selected.length * seatPrice;

  // Save booking
  bookings.push({ name, mobile, seats, total });
  localStorage.setItem("bookings", JSON.stringify(bookings));

  // Mark seats booked
  bookedSeats = bookedSeats.concat(selected);

  // Fill ticket
  document.getElementById("tName").innerText = name;
  document.getElementById("tMobile").innerText = mobile;
  document.getElementById("tSeats").innerText = seats;
  document.getElementById("tAmount").innerText = total;

  let qrText = "http://localhost:3000/ticket.html?" +
  "BUS=" + selectedBus.name +
  "&TIME=" + selectedBus.time +
  "&DATE=" + selectedBus.date +
  "&ROUTE=" + selectedBus.route +
  "&NAME=" + name +
  "&MOBILE=" + mobile +
  "&SEATS=" + seats +
  "&AMOUNT=" + total;

document.getElementById("qr").src =
  "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + encodeURIComponent(qrText);


  // Close payment, open ticket
  document.getElementById("paymentModal").style.display = "none";
  document.getElementById("ticketModal").style.display = "flex";
}




function printTicket() {
  let content = document.getElementById("ticketBox").innerHTML;

  let win = window.open("", "", "width=400,height=600");
  win.document.write("<html><body>" + content + "</body></html>");
  win.document.close();
  win.print()
}


function closeTicket() {
  document.getElementById("ticketModal").style.display = "none";
  selected = [];
}

function openHistory() {
  let list = document.getElementById("historyList");
  list.innerHTML = "";

  bookings.forEach((b, i) => {
    list.innerHTML += `
      <p><b>${i + 1}. ${b.name}</b><br>
      Seats: ${b.seats}<br>
      Total: ₹${b.total}</p><hr>
    `;
  });

  document.getElementById("historyModal").style.display = "flex";
}

function closeHistory() {
  document.getElementById("historyModal").style.display = "none";
}
 
function cancelTicket(index) {
  let seats = bookings[index].seats.split(",").map(Number);

  bookedSeats = bookedSeats.filter(s => !seats.includes(s));

  bookings.splice(index, 1);
  localStorage.setItem("bookings", JSON.stringify(bookings));

  openHistory(); // refresh
  alert("Ticket Cancelled & Seats Released");
}
