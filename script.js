// ===== إعدادات الدوام =====
const SETTINGS = {
  startHour: 8, startMin: 0,
  endHour: 15, endMin: 0,
  breakStart: "11:00", breakEnd: "12:00",
  slotMinutes: 20
};

// ===== بيانات المساقات والمحاضرين والأيام =====
const COURSES = [
  {
    id: 1, name: "تصميم مواقع",
    lecturers: [
      { name: "أ. أسامة إنشاصي", days: ["السبت", "الاثنين", "الأربعاء"] }
    ]
  },
  {
    id: 2, name: "أساسيات البرمجة",
    lecturers: [
      { name: "د. رمزي عاطف مطر", days: ["السبت", "الأحد", "الثلاثاء"] }
    ]
  },
  {
    id: 3, name: "تجربة المستخدم وتصميم الواجهات",
    lecturers: [
      { name: "أ. منى عطوه أبو معيلق", days: ["الأحد", "الثلاثاء", "الخميس"] }
    ]
  }
];

// ===== المتغيرات =====
let selectedCourse = null;
let selectedLecturer = null;
let selectedDay = null;
let selectedSlot = null;
let bookings = JSON.parse(localStorage.getItem("bookings") || "[]");

// ===== عرض المساقات =====
function renderCourses() {
  const box = document.getElementById("courses-list");
  box.innerHTML = "";
  COURSES.forEach(course => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `<h3>${course.name}</h3><p>اضغط للاختيار</p>`;
    div.onclick = () => selectCourse(course);
    box.appendChild(div);
  });
}

function selectCourse(course) {
  selectedCourse = course;
  showStage(2);
  renderLecturers();
}

// ===== عرض المحاضرين =====
function renderLecturers() {
  const box = document.getElementById("lecturers-list");
  box.innerHTML = "";
  selectedCourse.lecturers.forEach(lec => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `<h3>${lec.name}</h3><p>${selectedCourse.name}</p>`;
    div.onclick = () => selectLecturer(lec);
    box.appendChild(div);
  });
}

function selectLecturer(lec) {
  selectedLecturer = lec;
  showStage(3);
  renderDays();
}

// ===== عرض الأيام =====
function renderDays() {
  const box = document.getElementById("days-list");
  box.innerHTML = "";
  selectedLecturer.days.forEach(day => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `<h3>${day}</h3>`;
    div.onclick = () => selectDay(day);
    box.appendChild(div);
  });
}

function selectDay(day) {
  selectedDay = day;
  showStage(4);
  renderSlots();
}

// ===== توليد الفترات =====
function toMinutes(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}
function toTime(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, "0");
  const m = String(mins % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function renderSlots() {
  const box = document.getElementById("slots-list");
  box.innerHTML = "";
  document.getElementById("booking-form").classList.add("hidden");

  let start = SETTINGS.startHour * 60 + SETTINGS.startMin;
  let end = SETTINGS.endHour * 60 + SETTINGS.endMin;
  let breakS = toMinutes(SETTINGS.breakStart);
  let breakE = toMinutes(SETTINGS.breakEnd);

  for (let t = start; t + SETTINGS.slotMinutes <= end; t += SETTINGS.slotMinutes) {
    if (t >= breakS && t < breakE) {
      if (t === breakS) {
        const b = document.createElement("div");
        b.className = "break-label";
        b.textContent = "☕ استراحة من 11:00 إلى 12:00 - لا يوجد حجز";
        box.appendChild(b);
      }
      continue;
    }
    let slotText = `${toTime(t)} - ${toTime(t + SETTINGS.slotMinutes)}`;
    let isBooked = bookings.some(b =>
      b.course === selectedCourse.name &&
      b.lecturer === selectedLecturer.name &&
      b.day === selectedDay &&
      b.slot === slotText
    );

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot" + (isBooked ? " booked" : "");
    btn.textContent = slotText + (isBooked ? " - محجوز" : "");
    btn.disabled = isBooked;
    btn.onclick = () => selectSlot(slotText, btn);
    box.appendChild(btn);
  }
}

function selectSlot(slotText, btn) {
  selectedSlot = slotText;
  document.querySelectorAll(".slot").forEach(s => s.classList.remove("selected"));
  btn.classList.add("selected");
  document.getElementById("booking-form").classList.remove("hidden");
  document.getElementById("selected-slot-text").textContent =
    `${selectedCourse.name} - ${selectedLecturer.name} - ${selectedDay} - ${slotText}`;
}

// ===== التنقل بين المراحل =====
function showStage(num) {
  ["stage-course", "stage-lecturer", "stage-day", "stage-slot"].forEach((id, i) => {
    document.getElementById(id).classList.toggle("hidden", i + 1 !== num);
  });
  [1, 2, 3, 4].forEach(n => {
    document.getElementById("step" + n + "-ind").classList.toggle("active", n === num);
  });
}
function goBack(num) { showStage(num); }

// ===== التحقق والحفظ =====
document.getElementById("booking-form").addEventListener("submit", function (e) {
  e.preventDefault();

  let name = document.getElementById("studentName").value.trim();
  let idNum = document.getElementById("studentId").value.trim();
  let email = document.getElementById("studentEmail").value.trim();
  let title = document.getElementById("projectTitle").value.trim();

  let ok = true;
  if (!/^[\u0600-\u06FFa-zA-Z ]{3,100}$/.test(name)) {
    document.getElementById("err-name").textContent = "الاسم لازم 3-100 حرف، حروف فقط بدون أرقام";
    ok = false;
  } else document.getElementById("err-name").textContent = "";
  if (!/^[0-9]{10}$/.test(idNum)) {
    document.getElementById("err-id").textContent = "الرقم الجامعي لازم 10 أرقام فقط";
    ok = false;
  } else document.getElementById("err-id").textContent = "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) {
    document.getElementById("err-email").textContent = "اكتب بريد إلكتروني صحيح";
    ok = false;
  } else document.getElementById("err-email").textContent = "";
  if (title.length < 5 || title.length > 100) {
    document.getElementById("err-title").textContent = "عنوان المشروع من 5 لـ 100 حرف";
    ok = false;
  } else document.getElementById("err-title").textContent = "";

  if (!ok) return;

  let exists = bookings.some(b =>
    b.course === selectedCourse.name &&
    b.lecturer === selectedLecturer.name &&
    b.day === selectedDay && b.slot === selectedSlot
  );
  if (exists) { alert("هاي الفترة محجوزة، اختار فترة تانية"); return; }

  bookings.push({
    course: selectedCourse.name, lecturer: selectedLecturer.name,
    day: selectedDay, slot: selectedSlot,
    name: name, studentId: idNum, email: email, title: title
  });
  localStorage.setItem("bookings", JSON.stringify(bookings));
alert("تم تأكيد الحجز بنجاح! الفترة محجوزة");
  document.getElementById("success-msg").textContent = "✅ تم تأكيد الحجز بنجاح! الفترة صارت محجوزة.";
  renderSlots();
});

// ===== البداية =====
renderCourses();