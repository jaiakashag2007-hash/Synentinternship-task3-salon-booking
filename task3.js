
const bookingForm = document.getElementById("bookingForm");
const bookingList = document.getElementById("bookingList");
const message = document.getElementById("message");

let bookings = JSON.parse(localStorage.getItem("salonBookings")) || [];

const servicePrices = {
    "Haircut": 300,
    "Hair Styling": 500,
    "Facial": 700,
    "Manicure": 400
};

// Set minimum booking date to today
const today = new Date();
const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

document.getElementById("date").min = localToday;

// Save bookings in browser storage
function saveBookings() {
    localStorage.setItem("salonBookings", JSON.stringify(bookings));
}

// Display all appointments
function displayBookings() {
    bookingList.innerHTML = "";

    bookings.forEach(booking => {
        const row = document.createElement("tr");

        const values = [
            booking.name,
            booking.phone,
            booking.service + " (₹" + booking.price + ")",
            booking.date,
            booking.time
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Booking status
        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        ["Pending", "Confirmed", "Completed"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;

            if (booking.status === status) {
                option.selected = true;
            }

            statusSelect.appendChild(option);
        });

        statusSelect.addEventListener("change", () => {
            booking.status = statusSelect.value;
            saveBookings();
            updateSummary();
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        // Delete booking
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            bookings = bookings.filter(item => item.id !== booking.id);
            saveBookings();
            displayBookings();
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        bookingList.appendChild(row);
    });

    document.getElementById("noBookings").style.display =
        bookings.length === 0 ? "block" : "none";

    updateSummary();
}

// Update booking statistics
function updateSummary() {
    document.getElementById("totalBookings").textContent =
        bookings.length;

    document.getElementById("confirmedBookings").textContent =
        bookings.filter(b => b.status === "Confirmed").length;

    document.getElementById("completedBookings").textContent =
        bookings.filter(b => b.status === "Completed").length;
}

// Book a new appointment
bookingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const service = document.getElementById("service").value;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;
    const notes = document.getElementById("notes").value.trim();

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter a valid 10-digit phone number.");
        return;
    }

    if (date < localToday) {
        alert("Please select today or a future date.");
        return;
    }

    // Prevent double booking of the same time slot
    const slotAlreadyBooked = bookings.some(booking =>
        booking.date === date &&
        booking.time === time
    );

    if (slotAlreadyBooked) {
        alert("This time slot is already booked. Please select another time.");
        return;
    }

    const newBooking = {
        id: Date.now(),
        name: name,
        phone: phone,
        service: service,
        price: servicePrices[service],
        date: date,
        time: time,
        notes: notes,
        status: "Pending"
    };

    bookings.push(newBooking);

    saveBookings();
    displayBookings();
    bookingForm.reset();

    document.getElementById("date").min = localToday;

    message.textContent =
        "Appointment booked successfully! Your booking is Pending.";

    document.getElementById("admin").scrollIntoView({
        behavior: "smooth"
    });
});

// Load saved appointments
displayBookings();
