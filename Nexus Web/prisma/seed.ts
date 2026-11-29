import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  Prisma,
  Role,
  Semester,
  StudentStatus,
  CourseCategory,
  RegistrationStatus,
  SlotType,
  PaymentStatus,
  IdStatus,
  AllocationStatus,
} from "../app/generated/prisma/client";
import { faker } from "@faker-js/faker";
import { hash } from "bcrypt";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// ------------------------- SETTINGS -------------------------
const CURRENT_SESSION = "2025/2026";
const CURRENT_SEMESTER: Semester = Semester.FIRST;
const RELEASE_CURRENT_RESULTS = true; // false = current semester has no scores yet
const STUDENTS_PER_LEVEL = 10; // random students per level (plus the featured one)
const DEFAULT_PASSWORD = "password123"; // every seeded account uses this

const START = parseInt(CURRENT_SESSION.slice(0, 4)); // 2025
const sessionOf = (startYear: number) => `${startYear}/${startYear + 1}`;

// ------------------------- HELPERS -------------------------
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round2 = (n: number) => Math.round(n * 100) / 100;
const noise = (spread: number) =>
  ((faker.number.float({ min: -1, max: 1 }) + faker.number.float({ min: -1, max: 1 })) / 2) * spread;

function gradeOf(total: number) {
  if (total >= 70) return { grade: "A", gradePoint: 5 };
  if (total >= 60) return { grade: "B", gradePoint: 4 };
  if (total >= 50) return { grade: "C", gradePoint: 3 };
  if (total >= 45) return { grade: "D", gradePoint: 2 };
  if (total >= 40) return { grade: "E", gradePoint: 1 };
  return { grade: "F", gradePoint: 0 };
}

// ability: 0.4 (weak) to 0.95 (very strong) -> scores follow it
function makeScores(ability: number) {
  const ca = () => clamp(Math.round(10 * ability + noise(3)), 0, 10);
  const ca1 = ca(), ca2 = ca(), ca3 = ca(), ca4 = ca();
  const exam = clamp(Math.round(60 * ability + noise(15)), 0, 60);
  const total = ca1 + ca2 + ca3 + ca4 + exam;
  return { ca1, ca2, ca3, ca4, exam, total, ...gradeOf(total) };
}

// every semester a student has been through, up to the current one
function semesterSequence(entryStart: number) {
  const out: { session: string; semester: Semester; level: number; isCurrent: boolean }[] = [];
  for (let y = entryStart; y <= START; y++) {
    for (const semester of [Semester.FIRST, Semester.SECOND]) {
      if (y === START && semester === Semester.SECOND && CURRENT_SEMESTER === Semester.FIRST) continue;
      out.push({
        session: sessionOf(y),
        semester,
        level: (y - entryStart + 1) * 100,
        isCurrent: y === START && semester === CURRENT_SEMESTER,
      });
    }
  }
  return out;
}

// ------------------------- STATIC DATA -------------------------
const FIRST_NAMES = [
  "Usman", "Aisha", "Ibrahim", "Fatima", "Musa", "Zainab", "Abdullahi", "Hauwa", "Yusuf", "Amina",
  "Sani", "Maryam", "Bello", "Khadija", "Aminu", "Halima", "Garba", "Rukayya", "Shehu", "Safiya",
  "Chinedu", "Ngozi", "Emeka", "Blessing", "Tunde", "Folake", "David", "Grace", "Joseph", "Esther",
];
const LAST_NAMES = [
  "Adams", "Abubakar", "Danladi", "Lawal", "Bello", "Suleiman", "Ahmad", "Sule", "Mohammed", "Yakubu",
  "Garba", "Idris", "Umar", "Nuhu", "Aliyu", "Okafor", "Nwosu", "Eze", "Adeyemi", "Balogun",
  "Salisu", "Haruna", "Jibril", "Tanko", "Kabir",
];

const HOSTELS = ["Emerald Hall", "Sapphire Hall", "Ruby Hall", "Amber Hall", "Jade Hall"];
const VENUES = [
  "ICT Lecture Hall A", "ICT Lecture Hall B", "Software Lab 2", "Computer Science Block",
  "Science Complex 101", "Science Complex 204", "Faculty Auditorium", "Lecture Theatre 1",
];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES: [string, string][] = [["08:00", "10:00"], ["10:30", "12:30"], ["14:00", "16:00"]];

const DEPT_BY_PREFIX: Record<string, string> = {
  CSC: "Computer Science",
  MTH: "Mathematics",
  PHY: "Physics",
  CHM: "Chemistry",
  STA: "Statistics",
  GST: "General Studies",
};

const LECTURERS = [
  { name: "Ibrahim Danladi", title: "Dr.", department: "Computer Science" },
  { name: "Usman Garba", title: "Engr.", department: "Computer Science" },
  { name: "Soo-jin Park", title: "Dr.", department: "Computer Science" },
  { name: "Aisha Bello", title: "Dr.", department: "Computer Science" },
  { name: "Musa Abdullahi", title: "Prof.", department: "Computer Science" },
  { name: "Fatima Yusuf", title: "Dr.", department: "Computer Science" },
  { name: "Chinedu Okafor", title: "Dr.", department: "Mathematics" },
  { name: "Hauwa Sani", title: "Dr.", department: "Physics" },
  { name: "Emeka Nwosu", title: "Dr.", department: "Chemistry" },
  { name: "Zainab Lawal", title: "Dr.", department: "Statistics" },
  { name: "Abdulrahman Sule", title: "Mr.", department: "General Studies" },
];

// These match the lecture timetable in your design (Tuesday view)
const LECTURER_OVERRIDE: Record<string, string> = {
  "CSC 411": "Ibrahim Danladi",
  "CSC 413": "Usman Garba",
  "CSC 415": "Soo-jin Park",
};
const LECTURE_OVERRIDE: Record<string, { day: string; start: string; end: string; venue: string }> = {
  "CSC 411": { day: "Tuesday", start: "08:00", end: "10:00", venue: "ICT Lecture Hall A" },
  "CSC 413": { day: "Tuesday", start: "10:30", end: "12:30", venue: "Software Lab 2" },
  "CSC 415": { day: "Tuesday", start: "14:00", end: "16:00", venue: "Computer Science Block" },
};

type CourseSeed = {
  code: string; title: string; units: number; level: number;
  semester: Semester; category: CourseCategory;
};
const F = Semester.FIRST, S = Semester.SECOND;
const CORE = CourseCategory.CORE, ELECTIVE = CourseCategory.ELECTIVE;
const c = (
  code: string, title: string, units: number, level: number,
  semester: Semester, category: CourseCategory = CORE
): CourseSeed => ({ code, title, units, level, semester, category });

// Full course catalogue, 100L to 400L
const COURSES: CourseSeed[] = [
  // ---- 100 LEVEL ----
  c("GST 111", "Communication in English I", 2, 100, F),
  c("MTH 101", "Elementary Mathematics I", 3, 100, F),
  c("PHY 101", "General Physics I", 3, 100, F),
  c("CHM 101", "General Chemistry I", 3, 100, F),
  c("CSC 101", "Introduction to Computer Science", 3, 100, F),
  c("STA 111", "Descriptive Statistics", 3, 100, F),
  c("GST 112", "Logic, Philosophy and Human Existence", 2, 100, S),
  c("MTH 102", "Elementary Mathematics II", 3, 100, S),
  c("PHY 102", "General Physics II", 3, 100, S),
  c("CHM 102", "General Chemistry II", 3, 100, S),
  c("CSC 102", "Introduction to Problem Solving", 3, 100, S),
  c("STA 112", "Introduction to Probability", 3, 100, S),
  // ---- 200 LEVEL ----
  c("CSC 201", "Computer Programming I", 3, 200, F),
  c("CSC 203", "Discrete Structures", 3, 200, F),
  c("CSC 205", "Operating Systems I", 3, 200, F),
  c("CSC 207", "Digital Logic Design", 3, 200, F),
  c("MTH 201", "Mathematical Methods I", 3, 200, F),
  c("GST 211", "Peace and Conflict Resolution", 2, 200, F),
  c("STA 201", "Probability Theory", 3, 200, F, ELECTIVE),
  c("CSC 202", "Computer Programming II", 3, 200, S),
  c("CSC 204", "Computer Architecture", 3, 200, S),
  c("CSC 206", "Introduction to Database Systems", 3, 200, S),
  c("CSC 208", "Numerical Computation", 3, 200, S),
  c("MTH 202", "Mathematical Methods II", 3, 200, S),
  c("GST 212", "Entrepreneurship Studies I", 2, 200, S),
  // ---- 300 LEVEL ----
  c("CSC 301", "Data Structures", 3, 300, F),
  c("CSC 303", "Design and Analysis of Algorithms", 3, 300, F),
  c("CSC 305", "Data Communications and Networks", 3, 300, F),
  c("CSC 307", "Object Oriented Programming", 3, 300, F),
  c("CSC 309", "Artificial Intelligence", 3, 300, F),
  c("CSC 311", "Contemporary Issues in Computer Science", 2, 300, F),
  c("CSC 302", "Compiler Construction", 3, 300, S),
  c("CSC 304", "Software Engineering I", 3, 300, S),
  c("CSC 306", "Web Technologies", 3, 300, S),
  c("CSC 308", "Human Computer Interaction", 3, 300, S),
  c("CSC 310", "Systems Analysis and Design", 3, 300, S),
  c("CSC 312", "Industrial Training Seminar", 2, 300, S),
  // ---- 400 LEVEL ----
  c("CSC 411", "Machine Learning", 3, 400, F),
  c("CSC 413", "Full-Stack Web Development", 3, 400, F),
  c("CSC 415", "Computer & Network Security", 3, 400, F),
  c("CSC 417", "Software Engineering Project", 3, 400, F),
  c("CSC 419", "Cyber Security & Cryptography", 3, 400, F),
  c("GST 411", "Entrepreneurship & Innovation", 2, 400, F),
  c("MTH 401", "Advanced Calculus", 3, 400, F, ELECTIVE),
  c("CSC 402", "Final Year Research Project", 6, 400, S),
  c("CSC 404", "Computer Graphics", 3, 400, S),
  c("CSC 406", "Mobile Application Development", 3, 400, S),
  c("CSC 408", "Data Mining", 3, 400, S),
  c("CSC 410", "Cloud Computing", 3, 400, S),
];

// ------------------------- MAIN -------------------------
async function main() {
  faker.seed(42); // same data every run; change the number for different data
  const passwordHash = await hash(DEFAULT_PASSWORD, 10);

  // ---------- 0. CLEAR (children first, parents last) ----------
  console.log("Clearing old data...");
  await prisma.notification.deleteMany();
  await prisma.accommodation.deleteMany();
  await prisma.fee.deleteMany();
  await prisma.timetable.deleteMany();
  await prisma.semesterResult.deleteMany();
  await prisma.result.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.course.deleteMany();
  await prisma.digitalId.deleteMany();
  await prisma.student.deleteMany();
  await prisma.lecturer.deleteMany();
  await prisma.user.deleteMany();

  // Rows are built in memory first, then inserted in dependency order
  const users: Prisma.UserCreateManyInput[] = [];
  const lecturers: Prisma.LecturerCreateManyInput[] = [];
  const students: Prisma.StudentCreateManyInput[] = [];
  const digitalIds: Prisma.DigitalIdCreateManyInput[] = [];
  const courses: Prisma.CourseCreateManyInput[] = [];
  const registrations: Prisma.RegistrationCreateManyInput[] = [];
  const results: Prisma.ResultCreateManyInput[] = [];
  const semesterResults: Prisma.SemesterResultCreateManyInput[] = [];
  const timetables: Prisma.TimetableCreateManyInput[] = [];
  const fees: Prisma.FeeCreateManyInput[] = [];
  const accommodations: Prisma.AccommodationCreateManyInput[] = [];
  const notifications: Prisma.NotificationCreateManyInput[] = [];

  // ---------- 1 & 2. USERS + LECTURERS ----------
  for (const l of LECTURERS) {
    const userId = faker.string.uuid();
    const [first, ...rest] = l.name.toLowerCase().split(" ");
    users.push({
      id: userId,
      email: `${first}.${rest.join("")}@fudutsinma.edu.ng`,
      passwordHash,
      role: Role.LECTURER,
    });
    lecturers.push({
      id: faker.string.uuid(),
      name: l.name,
      title: l.title,
      department: l.department,
      phone: `080${faker.string.numeric(8)}`,
      office: `${l.department} Block, Room ${faker.number.int({ min: 1, max: 30 })}`,
      userId,
    });
  }

  // ---------- 5. COURSES (needs lecturers) ----------
  const pickCounter: Record<string, number> = {};
  const courseIdByCode: Record<string, string> = {};
  for (const cs of COURSES) {
    const prefix = cs.code.split(" ")[0];
    const dept = DEPT_BY_PREFIX[prefix];
    let lecturer = lecturers.find((l) => l.name === LECTURER_OVERRIDE[cs.code]);
    if (!lecturer) {
      const pool = lecturers.filter((l) => l.department === dept);
      pickCounter[dept] = (pickCounter[dept] ?? 0) + 1;
      lecturer = pool[pickCounter[dept] % pool.length];
    }
    const id = faker.string.uuid();
    courseIdByCode[cs.code] = id;
    courses.push({
      id,
      code: cs.code,
      title: cs.title,
      units: cs.units,
      level: cs.level,
      semester: cs.semester,
      lecturerId: lecturer.id!,
    });
  }
  const courseByCode = Object.fromEntries(COURSES.map((x) => [x.code, x]));

  // ---------- 1 & 3. STUDENT USERS + STUDENTS ----------
  type Plan = {
    id: string; matricNo: string; entryStart: number; level: number;
    ability: number; featured: boolean;
  };
  const plans: Plan[] = [];
  const seqByYear: Record<number, number> = {};

  const addStudent = (opts: {
    first: string; last: string; level: number; featured?: boolean;
    matricSeq?: number; email?: string; ability: number;
  }) => {
    const entryStart = START - (opts.level / 100 - 1);
    seqByYear[entryStart] = (seqByYear[entryStart] ?? 1100) + 1;
    const matricSeq = opts.matricSeq ?? seqByYear[entryStart];
    const matricNo = `CSA/${entryStart}/${matricSeq}`;
    const userId = faker.string.uuid();
    const studentId = faker.string.uuid();
    const email =
      opts.email ??
      `${opts.first}.${opts.last}${matricSeq}@students.fudutsinma.edu.ng`.toLowerCase();

    users.push({ id: userId, email, passwordHash, role: Role.STUDENT });
    students.push({
      id: studentId,
      name: `${opts.first} ${opts.last}`,
      matricNo,
      photo: faker.image.avatar(),
      programme: "B.Sc. Computer Science",
      department: "Computer Science",
      faculty: "Faculty of Science",
      entrySession: sessionOf(entryStart),
      currentLevel: opts.level,
      status: StudentStatus.ACTIVE,
      userId,
    });
    plans.push({
      id: studentId, matricNo, entryStart, level: opts.level,
      ability: opts.ability, featured: !!opts.featured,
    });
  };

  // Featured student from your design (login: usman.adams@students.fudutsinma.edu.ng)
  addStudent({
    first: "Usman", last: "Adams", level: 400, featured: true, matricSeq: 1045,
    email: "usman.adams@students.fudutsinma.edu.ng", ability: 0.78,
  });
  for (const level of [100, 200, 300, 400]) {
    for (let i = 0; i < STUDENTS_PER_LEVEL; i++) {
      addStudent({
        first: faker.helpers.arrayElement(FIRST_NAMES),
        last: faker.helpers.arrayElement(LAST_NAMES),
        level,
        ability: faker.number.float({ min: 0.42, max: 0.93 }),
      });
    }
  }

  // ---------- 4. DIGITAL IDs ----------
  plans.forEach((p, i) => {
    digitalIds.push({
      id: faker.string.uuid(),
      cardNo: `FUDMA${START}${String(i + 1).padStart(5, "0")}`,
      securityCode: `FUDMA-ID-${START}`,
      barcode: p.featured ? "922234 898698" : `${faker.string.numeric(6)} ${faker.string.numeric(6)}`,
      issueDate: faker.date.between({ from: `${START}-10-01`, to: `${START}-10-20` }),
      expiryDate: new Date(`${START + 1}-10-31`),
      status: IdStatus.VERIFIED,
      studentId: p.id,
    });
  });

  // ---------- 6, 7, 8, 10, 11 (per student, per semester) ----------
  const FEE = { tuition: 32500, ictLevy: 7500, deptDues: 5250, libraryFees: 2500 };
  const TOTAL_FEE = FEE.tuition + FEE.ictLevy + FEE.deptDues + FEE.libraryFees; // 47,750

  for (const p of plans) {
    let cumTCR = 0;
    let cumTGP = 0;
    let prevCgpa: number | null = null;
    const hostelSessions = new Set<string>();

    for (const sem of semesterSequence(p.entryStart)) {
      const sessionStart = parseInt(sem.session.slice(0, 4));

      // --- Registrations for this semester
      let semRegs = COURSES.filter((x) => x.level === sem.level && x.semester === sem.semester);
      semRegs = semRegs.filter((x) =>
        x.category === ELECTIVE ? !p.featured && faker.datatype.boolean(0.6) : true
      );

      const released = !sem.isCurrent || RELEASE_CURRENT_RESULTS;
      let tcr = 0, tce = 0, tgp = 0;

      for (const cs of semRegs) {
        const registrationId = faker.string.uuid();
        registrations.push({
          id: registrationId,
          session: sem.session,
          semester: sem.semester,
          level: sem.level,
          category: cs.category,
          status: RegistrationStatus.REGISTERED,
          confirmedByExamOfficer: true,
          confirmedByHod: true,
          confirmedByDean: true,
          studentId: p.id,
          courseId: courseIdByCode[cs.code],
        });

        // --- Result (scores -> total -> grade -> grade point)
        if (released) {
          const sc = makeScores(p.ability);
          results.push({
            id: faker.string.uuid(),
            ca1: sc.ca1, ca2: sc.ca2, ca3: sc.ca3, ca4: sc.ca4,
            exam: sc.exam, total: sc.total,
            grade: sc.grade, gradePoint: sc.gradePoint,
            registrationId,
          });
          tcr += cs.units;
          if (sc.gradePoint > 0) tce += cs.units;
          tgp += cs.units * sc.gradePoint;
        }
      }

      // --- Semester summary (TCR, TCE, TGP, LCGPA, GPA, CGPA)
      if (released && tcr > 0) {
        cumTCR += tcr;
        cumTGP += tgp;
        const gpa = round2(tgp / tcr);
        const cgpa = round2(cumTGP / cumTCR);
        semesterResults.push({
          id: faker.string.uuid(),
          session: sem.session,
          semester: sem.semester,
          level: sem.level,
          tcr, tce, tgp,
          lcgpa: prevCgpa,
          gpa, cgpa,
          studentId: p.id,
        });
        prevCgpa = cgpa;
      }

      // --- Fee for this semester (one row per student per semester)
      let status: PaymentStatus = PaymentStatus.PAID;
      if (sem.isCurrent && !p.featured) {
        status = faker.helpers.weightedArrayElement([
          { weight: 80, value: PaymentStatus.PAID },
          { weight: 12, value: PaymentStatus.PART },
          { weight: 8, value: PaymentStatus.UNPAID },
        ]);
      }
      const amountPaid =
        status === PaymentStatus.PAID ? TOTAL_FEE
        : status === PaymentStatus.PART ? Math.round(TOTAL_FEE / 2)
        : 0;
      const feeFrom = sem.semester === Semester.FIRST ? `${sessionStart}-09-15` : `${sessionStart + 1}-02-01`;
      const feeTo = sem.semester === Semester.FIRST ? `${sessionStart}-10-20` : `${sessionStart + 1}-03-10`;
      fees.push({
        id: faker.string.uuid(),
        session: sem.session,
        semester: sem.semester,
        ...FEE,
        totalFee: TOTAL_FEE,
        amountPaid,
        balance: TOTAL_FEE - amountPaid,
        status,
        reference: amountPaid > 0 ? `FUDMA-PAY-${faker.string.numeric(8)}` : null,
        paidAt: amountPaid > 0 ? faker.date.between({ from: feeFrom, to: feeTo }) : null,
        studentId: p.id,
      });

      // --- Hostel (one allocation per student per session)
      if (!hostelSessions.has(sem.session)) {
        hostelSessions.add(sem.session);
        const isFeaturedCurrent = p.featured && sem.session === CURRENT_SESSION;
        if (isFeaturedCurrent || faker.datatype.boolean(0.55)) {
          accommodations.push({
            id: faker.string.uuid(),
            session: sem.session,
            hostelName: isFeaturedCurrent ? "Emerald Hall" : faker.helpers.arrayElement(HOSTELS),
            roomNo: isFeaturedCurrent ? "201" : `${faker.number.int({ min: 1, max: 3 })}${faker.string.numeric(2)}`,
            occupancy: isFeaturedCurrent ? "4/4" : `${faker.number.int({ min: 2, max: 4 })}/4`,
            status: AllocationStatus.CONFIRMED,
            allocatedAt: isFeaturedCurrent
              ? new Date(`${sessionStart}-10-15`)
              : faker.date.between({ from: `${sessionStart}-10-01`, to: `${sessionStart}-10-31` }),
            studentId: p.id,
          });
        }
      }
    }

    // --- Personal notifications
    const currentFee = fees.find(
      (f) => f.studentId === p.id && f.session === CURRENT_SESSION && f.semester === CURRENT_SEMESTER
    );
    if (currentFee && currentFee.status === PaymentStatus.PAID) {
      notifications.push({
        id: faker.string.uuid(),
        title: "School fees payment received",
        body: `Your payment of ₦${TOTAL_FEE.toLocaleString("en-NG")} for ${CURRENT_SESSION} has been confirmed.`,
        isUrgent: false,
        createdAt: faker.date.between({ from: `${START}-09-20`, to: `${START}-10-25` }),
        studentId: p.id,
      });
    } else if (currentFee) {
      notifications.push({
        id: faker.string.uuid(),
        title: "URGENT: Outstanding school fees",
        body: `You have an outstanding balance of ₦${currentFee.balance.toLocaleString("en-NG")}. Clear it to be cleared for examinations.`,
        isUrgent: true,
        createdAt: new Date(`${START}-11-05`),
        studentId: p.id,
      });
    }
    if (RELEASE_CURRENT_RESULTS) {
      notifications.push({
        id: faker.string.uuid(),
        title: "Results released",
        body: `Your results for the ${CURRENT_SEMESTER === Semester.FIRST ? "1st" : "2nd"} semester, ${CURRENT_SESSION} are now available.`,
        isUrgent: false,
        createdAt: new Date(`${START}-12-20`),
        studentId: p.id,
      });
    }
  }

  // ---------- 9. TIMETABLES (current session, needs courses) ----------
  const usedSlots: Record<string, Set<string>> = {};
  const groupKey = (level: number, sem: Semester) => `${level}-${sem}`;
  const slotKey = (day: string, start: string) => `${day}-${start}`;

  // reserve the override slots first so nothing else clashes with them
  for (const cs of COURSES) {
    const o = LECTURE_OVERRIDE[cs.code];
    if (!o) continue;
    const k = groupKey(cs.level, cs.semester);
    (usedSlots[k] ??= new Set()).add(slotKey(o.day, o.start));
  }
  const grid = DAYS.flatMap((d) => TIMES.map(([s, e]) => ({ day: d, start: s, end: e })));

  for (const cs of COURSES) {
    const k = groupKey(cs.level, cs.semester);
    usedSlots[k] ??= new Set();
    let lecture = LECTURE_OVERRIDE[cs.code];
    if (!lecture) {
      const free = grid.find((g) => !usedSlots[k].has(slotKey(g.day, g.start)))!;
      usedSlots[k].add(slotKey(free.day, free.start));
      lecture = { day: free.day, start: free.start, end: free.end, venue: faker.helpers.arrayElement(VENUES) };
    }
    timetables.push({
      id: faker.string.uuid(),
      type: SlotType.LECTURE,
      day: lecture.day,
      date: null,
      startTime: lecture.start,
      endTime: lecture.end,
      venue: lecture.venue,
      courseId: courseIdByCode[cs.code],
    });

    const examDate =
      cs.semester === Semester.FIRST
        ? faker.date.between({ from: `${START}-11-15`, to: `${START}-12-18` })
        : faker.date.between({ from: `${START + 1}-05-05`, to: `${START + 1}-06-20` });
    const [examStart, examEnd] = faker.helpers.arrayElement([["09:00", "12:00"], ["13:00", "16:00"]]);
    timetables.push({
      id: faker.string.uuid(),
      type: SlotType.EXAM,
      day: examDate.toLocaleDateString("en-US", { weekday: "long" }),
      date: examDate,
      startTime: examStart,
      endTime: examEnd,
      venue: faker.helpers.arrayElement(["Faculty Auditorium", "Lecture Theatre 1", "Examination Hall"]),
      courseId: courseIdByCode[cs.code],
    });
  }

  // ---------- 12. GENERAL NOTIFICATIONS (studentId = null -> everyone) ----------
  notifications.push(
    {
      id: faker.string.uuid(),
      title: "URGENT: 1st Semester Exams Commence Nov 15",
      body: "First semester examinations begin on 15 November. Make sure your course registration and fees are complete before then.",
      isUrgent: true,
      createdAt: new Date(`${START}-10-28`),
      studentId: null,
    },
    {
      id: faker.string.uuid(),
      title: `Hostel Allocation for ${CURRENT_SESSION} Released`,
      body: "Hostel allocations for the new session are out. Log in and open Accommodation to see your hall and room.",
      isUrgent: false,
      createdAt: new Date(`${START}-10-15`),
      studentId: null,
    },
    {
      id: faker.string.uuid(),
      title: "Deadline for Add/Drop: Oct 30",
      body: "The last day to add or drop courses is 30 October. No changes will be accepted after this date.",
      isUrgent: false,
      createdAt: new Date(`${START}-10-10`),
      studentId: null,
    },
    {
      id: faker.string.uuid(),
      title: "Library Workshop: Oct 25",
      body: "A workshop on using the library and e-resources holds on 25 October. All students are welcome.",
      isUrgent: false,
      createdAt: new Date(`${START}-10-18`),
      studentId: null,
    },
    {
      id: faker.string.uuid(),
      title: "Upcoming Event: Exam timetables released",
      body: "First semester exam timetables have been released. Important notice for all students.",
      isUrgent: false,
      createdAt: new Date(`${START}-11-01`),
      studentId: null,
    }
  );

  // ---------- INSERT, parents first ----------
  console.log("Inserting...");
  await prisma.user.createMany({ data: users });
  await prisma.lecturer.createMany({ data: lecturers });
  await prisma.student.createMany({ data: students });
  await prisma.digitalId.createMany({ data: digitalIds });
  await prisma.course.createMany({ data: courses });
  await prisma.registration.createMany({ data: registrations });
  await prisma.result.createMany({ data: results });
  await prisma.semesterResult.createMany({ data: semesterResults });
  await prisma.timetable.createMany({ data: timetables });
  await prisma.fee.createMany({ data: fees });
  await prisma.accommodation.createMany({ data: accommodations });
  await prisma.notification.createMany({ data: notifications });

  console.log("\nSeed complete:");
  console.table({
    users: users.length,
    lecturers: lecturers.length,
    students: students.length,
    digitalIds: digitalIds.length,
    courses: courses.length,
    registrations: registrations.length,
    results: results.length,
    semesterResults: semesterResults.length,
    timetables: timetables.length,
    fees: fees.length,
    accommodations: accommodations.length,
    notifications: notifications.length,
  });
  console.log(`\nLogin:  usman.adams@students.fudutsinma.edu.ng  /  ${DEFAULT_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());