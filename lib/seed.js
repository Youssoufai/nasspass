/**
 * Fictional demonstration data. All people, offices and numbers are invented.
 * Dates are generated relative to "today" so the demo always looks current.
 */
import { atTime, isoDate } from "./utils";

export const DEFAULT_SETTINGS = {
  institution: "National Assembly Complex",
  city: "Abuja, FCT",
  passPrefix: "NASS",
  requireIdCheck: true,
  sameDayAdmissionOnly: true,
  restrictOfficersToPost: true,
  allowAnyEntrance: true,
  autoExpireHour: "18:00",
  visitingHours: { start: "08:00", end: "17:00" },
};

export const ID_TYPES = [
  "National ID (NIN slip / card)",
  "International passport",
  "Driver's licence",
  "Permanent Voter's Card",
  "Organisation ID card",
];

export const PURPOSES = [
  "Official meeting",
  "Committee hearing / submission",
  "Constituency matter",
  "Delivery of documents",
  "Media / press engagement",
  "Courtesy visit",
  "Contract / vendor meeting",
  "Personal visit",
];

const posts = [
  { id: "pst_a", code: "GATE-A", name: "Main Gate (Gate A)", location: "Three Arms Zone approach", active: true },
  { id: "pst_sen", code: "SEN-L", name: "Senate Wing Lobby", location: "White House, ground floor", active: true },
  { id: "pst_hor", code: "HOR-L", name: "House Wing Lobby", location: "White House, ground floor", active: true },
  { id: "pst_nsb", code: "NSB-R", name: "New Senate Building Reception", location: "New Senate Building", active: true },
  { id: "pst_c", code: "GATE-C", name: "Annex Gate (Gate C)", location: "Senate Annex approach", active: false },
];

const offices = [
  { id: "off_abd", name: "Office of Sen. Halima Abdulkadir", chamber: "Senate", location: "New Senate Building, Suite 2.14", principal: "Sen. Halima Abdulkadir", active: true },
  { id: "off_oke", name: "Office of Sen. Chinedu Okeke", chamber: "Senate", location: "New Senate Building, Suite 3.07", principal: "Sen. Chinedu Okeke", active: true },
  { id: "off_ola", name: "Office of Sen. Babatunde Olaniyan", chamber: "Senate", location: "New Senate Building, Suite 1.22", principal: "Sen. Babatunde Olaniyan", active: true },
  { id: "off_ogb", name: "Office of Hon. Grace Ogbonna", chamber: "House of Representatives", location: "House Annex, Room 412", principal: "Hon. Grace Ogbonna", active: true },
  { id: "off_app", name: "Senate Committee on Appropriations", chamber: "Senate", location: "White House, Committee Room 211", principal: "Committee Clerk", active: true },
  { id: "off_edu", name: "House Committee on Basic Education", chamber: "House of Representatives", location: "House Annex, Room 108", principal: "Committee Clerk", active: true },
  { id: "off_cna", name: "Office of the Clerk to the National Assembly", chamber: "Bureaucracy", location: "White House, 3rd floor", principal: "Clerk to the National Assembly", active: true },
];

const users = [
  // Staff
  { id: "usr_aisha", name: "Aisha Bello", title: "Chief of Staff", role: "staff", officeId: "off_abd", email: "a.bello@nasspass.demo", phone: "+234 803 412 5567", status: "active", serviceNo: "NASS/ST/04412" },
  { id: "usr_ifeanyi", name: "Ifeanyi Chukwu", title: "Legislative Aide", role: "staff", officeId: "off_oke", email: "i.chukwu@nasspass.demo", phone: "+234 806 220 1189", status: "active", serviceNo: "NASS/ST/03190" },
  { id: "usr_kemi", name: "Oluwakemi Adeyemi", title: "Personal Assistant", role: "staff", officeId: "off_ola", email: "k.adeyemi@nasspass.demo", phone: "+234 809 771 3302", status: "active", serviceNo: "NASS/ST/05027" },
  { id: "usr_nkechi", name: "Nkechi Umeh", title: "Senior Legislative Aide", role: "staff", officeId: "off_ogb", email: "n.umeh@nasspass.demo", phone: "+234 812 445 9031", status: "active", serviceNo: "NASS/ST/02876" },
  { id: "usr_yakubu", name: "Yakubu Sani", title: "Committee Secretary", role: "staff", officeId: "off_app", email: "y.sani@nasspass.demo", phone: "+234 803 990 1254", status: "active", serviceNo: "NASS/ST/01733" },
  { id: "usr_rita", name: "Rita Okon", title: "Clerk Assistant", role: "staff", officeId: "off_edu", email: "r.okon@nasspass.demo", phone: "+234 708 115 6620", status: "suspended", serviceNo: "NASS/ST/06118" },
  // Security
  { id: "usr_musa", name: "Sgt. Musa Danjuma", title: "Duty Officer", role: "security", postId: "pst_a", email: "m.danjuma@nasspass.demo", phone: "+234 805 318 7742", status: "active", serviceNo: "NASS/SEC/1187" },
  { id: "usr_blessing", name: "Insp. Blessing Okoro", title: "Shift Supervisor", role: "security", postId: "pst_sen", email: "b.okoro@nasspass.demo", phone: "+234 813 602 4418", status: "active", serviceNo: "NASS/SEC/0942" },
  { id: "usr_emeka", name: "Cpl. Emeka Nwachukwu", title: "Duty Officer", role: "security", postId: "pst_hor", email: "e.nwachukwu@nasspass.demo", phone: "+234 902 384 1176", status: "active", serviceNo: "NASS/SEC/1310" },
  { id: "usr_fatima", name: "Cpl. Fatima Abubakar", title: "Duty Officer", role: "security", postId: "pst_nsb", email: "f.abubakar@nasspass.demo", phone: "+234 816 559 0327", status: "active", serviceNo: "NASS/SEC/1288" },
  // Admin
  { id: "usr_tobi", name: "Engr. Tobi Adewale", title: "ICT Systems Administrator", role: "admin", email: "t.adewale@nasspass.demo", phone: "+234 802 663 4910", status: "active", serviceNo: "NASS/ICT/0215" },
];

/** People who visit. Used to generate history. */
const VISITOR_POOL = [
  ["Chukwuemeka Nwosu", "Nwosu & Partners (Legal)"],
  ["Folasade Ogunleye", "Coastal Agro Cooperative"],
  ["Ibrahim Musa Garba", "Kaduna Farmers' Association"],
  ["Ngozi Eze", "Eastern Women in Trade Network"],
  ["Abdullahi Shehu", null],
  ["Oluwaseun Ojo", "Brightpath Consulting Ltd"],
  ["Hauwa Mohammed", "Daily Ledger (Press)"],
  ["Emeka Obi", "Obi Construction Services"],
  ["Zainab Lawal", "Civic Budget Watch"],
  ["Adaeze Okafor", "Federal Teaching Hospital, Enugu"],
  ["Bashir Aliyu", null],
  ["Funmilayo Akinwale", "Akinwale Foundation"],
  ["Yusuf Danladi", "Sahel Logistics Ltd"],
  ["Precious Etim", "Niger Delta Youth Forum"],
  ["Samuel Adebayo", "Primus Engineering"],
  ["Halima Usman", "Northern Health Initiative"],
  ["Kelechi Anyanwu", "Anyanwu Pharmaceuticals"],
  ["Rukayat Bello", null],
  ["Victor Okonkwo", "Meridian Data Systems"],
  ["Esther Danjuma", "Plateau Educators' Union"],
];

const HOSTS = {
  off_abd: ["Sen. Halima Abdulkadir", "Aisha Bello (Chief of Staff)"],
  off_oke: ["Sen. Chinedu Okeke", "Ifeanyi Chukwu (Legislative Aide)"],
  off_ola: ["Sen. Babatunde Olaniyan", "Oluwakemi Adeyemi (PA)"],
  off_ogb: ["Hon. Grace Ogbonna", "Nkechi Umeh (Senior Aide)"],
  off_app: ["Committee Chairman", "Yakubu Sani (Committee Secretary)"],
  off_edu: ["Committee Clerk"],
  off_cna: ["Deputy Clerk (Administration)"],
};

const OFFICE_STAFF = {
  off_abd: "usr_aisha",
  off_oke: "usr_ifeanyi",
  off_ola: "usr_kemi",
  off_ogb: "usr_nkechi",
  off_app: "usr_yakubu",
  off_edu: "usr_rita",
  off_cna: "usr_yakubu",
};

const OFFICE_POST = {
  off_abd: "pst_nsb",
  off_oke: "pst_nsb",
  off_ola: "pst_a",
  off_ogb: "pst_hor",
  off_app: "pst_sen",
  off_edu: "pst_hor",
  off_cna: "pst_a",
};

const POST_OFFICER = {
  pst_a: "usr_musa",
  pst_sen: "usr_blessing",
  pst_hor: "usr_emeka",
  pst_nsb: "usr_fatima",
};

// Small deterministic PRNG so the seeded history is stable between resets.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function phoneFor(i) {
  const prefixes = ["803", "805", "806", "807", "808", "809", "813", "816", "703", "706", "802", "812", "902", "905", "701"];
  const p = prefixes[i % prefixes.length];
  const n = String(1000000 + ((i * 7919 + 4271) % 8999999)).slice(-7);
  return `+234 ${p} ${n.slice(0, 3)} ${n.slice(3)}`;
}

function hhmm(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function addMinutes(iso, mins) {
  return new Date(new Date(iso).getTime() + mins * 60000).toISOString();
}

export function buildSeed() {
  const rand = rng(20241122);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const visits = [];
  const audit = [];
  let refCounter = 24100;
  let passCounter = 0;

  const log = (at, actorId, action, visit, details) =>
    audit.push({
      id: `aud_${audit.length + 1}`,
      at,
      actorId,
      action,
      visitId: visit?.id ?? null,
      visitRef: visit?.ref ?? null,
      subject: visit?.fullName ?? null,
      postId: visit?.pass?.postId ?? visit?.postId ?? null,
      details,
    });

  function make({ dateISO, officeId, visitorIdx, time, purpose, status, postId, checkInDelay = 8, stayMins = 70, hostIdx }) {
    const [fullName, organisation] = VISITOR_POOL[visitorIdx % VISITOR_POOL.length];
    const registeredBy = OFFICE_STAFF[officeId];
    const assignedPost = postId === undefined ? OFFICE_POST[officeId] : postId;
    const proposed = addMinutes(atTime(dateISO, "08:00"), -60 * 24 * (1 + Math.floor(rand() * 3)));
    const latest = addMinutes(new Date().toISOString(), -90);
    const registeredAt = proposed < latest ? proposed : latest;
    const v = {
      id: `vis_${visits.length + 1}`,
      ref: `NP-${refCounter++}`,
      fullName,
      phone: phoneFor(visitorIdx),
      organisation,
      officeId,
      hostName: HOSTS[officeId][hostIdx ?? Math.floor(rand() * HOSTS[officeId].length)],
      purpose,
      notes: "",
      date: dateISO,
      time,
      postId: assignedPost,
      status: "expected",
      registeredBy,
      registeredAt,
      updatedAt: registeredAt,
      verification: null,
      pass: null,
      checkInAt: null,
      checkOutAt: null,
      checkedOutBy: null,
      cancellation: null,
    };
    log(registeredAt, registeredBy, "visitor.registered", v, `Registered for ${dateISO} ${time}`);

    if (status === "cancelled") {
      const at = addMinutes(registeredAt, 180);
      v.status = "cancelled";
      v.cancellation = { at, by: registeredBy, reason: "Meeting rescheduled by host office" };
      v.updatedAt = at;
      log(at, registeredBy, "visitor.cancelled", v, "Meeting rescheduled by host office");
    }

    if (status === "checked_in" || status === "checked_out") {
      const post = assignedPost || pick(["pst_a", "pst_sen", "pst_nsb"]);
      const officer = POST_OFFICER[post];
      const inAt = addMinutes(atTime(dateISO, time), checkInDelay);
      passCounter += 1;
      const compact = dateISO.slice(2).replaceAll("-", "");
      v.verification = { idType: pick(ID_TYPES), idLast4: String(1000 + Math.floor(rand() * 8999)), by: officer, at: addMinutes(inAt, -2) };
      v.pass = { number: `NASS-${compact}-${String(passCounter * 37 + 1000).slice(-4)}`, issuedAt: inAt, issuedBy: officer, postId: post };
      v.checkInAt = inAt;
      v.status = "checked_in";
      v.updatedAt = inAt;
      log(v.verification.at, officer, "visit.verified", v, `Identity verified (${v.verification.idType})`);
      log(inAt, officer, "visit.admitted", v, `Entry approved at ${posts.find((p) => p.id === post).name}`);
      log(inAt, officer, "pass.issued", v, `Pass ${v.pass.number} issued`);
      if (status === "checked_out") {
        const outAt = addMinutes(inAt, stayMins);
        v.checkOutAt = outAt;
        v.checkedOutBy = officer;
        v.status = "checked_out";
        v.updatedAt = outAt;
        log(outAt, officer, "visit.checked_out", v, `Exit recorded, pass ${v.pass.number} returned`);
      }
    }
    visits.push(v);
    return v;
  }

  // ── History: past 21 working days ───────────────────────────────────────
  const officeIds = offices.map((o) => o.id);
  for (let back = 21; back >= 1; back--) {
    const dateISO = isoDate(-back);
    const dow = new Date(dateISO + "T12:00:00").getDay();
    if (dow === 0 || dow === 6) continue;
    const count = 4 + Math.floor(rand() * 6) + (dow === 2 || dow === 3 ? 3 : 0);
    for (let i = 0; i < count; i++) {
      const cancelled = rand() < 0.08;
      make({
        dateISO,
        officeId: pick(officeIds),
        visitorIdx: Math.floor(rand() * VISITOR_POOL.length),
        time: hhmm(9 * 60 + Math.floor(rand() * 14) * 30),
        purpose: pick(PURPOSES),
        status: cancelled ? "cancelled" : "checked_out",
        checkInDelay: Math.floor(rand() * 25) - 5 + 6,
        stayMins: 35 + Math.floor(rand() * 150),
      });
    }
  }

  // ── Today (other offices, so dashboards are populated) ─────────────────
  const t = isoDate(0);
  make({ dateISO: t, officeId: "off_ola", visitorIdx: 14, time: "08:30", purpose: "Contract / vendor meeting", status: "checked_out", stayMins: 55, hostIdx: 1 });
  make({ dateISO: t, officeId: "off_app", visitorIdx: 8, time: "09:00", purpose: "Committee hearing / submission", status: "checked_in", hostIdx: 1 });
  make({ dateISO: t, officeId: "off_cna", visitorIdx: 18, time: "09:30", purpose: "Official meeting", status: "checked_in", postId: "pst_a" });
  make({ dateISO: t, officeId: "off_ola", visitorIdx: 11, time: "11:00", purpose: "Courtesy visit", status: "expected", postId: "pst_a", hostIdx: 0 });
  make({ dateISO: t, officeId: "off_ogb", visitorIdx: 15, time: "11:30", purpose: "Constituency matter", status: "expected", hostIdx: 0 });
  make({ dateISO: t, officeId: "off_oke", visitorIdx: 16, time: "13:00", purpose: "Official meeting", status: "expected", postId: null, hostIdx: 0 });
  make({ dateISO: t, officeId: "off_app", visitorIdx: 12, time: "14:00", purpose: "Committee hearing / submission", status: "cancelled", hostIdx: 1 });
  make({ dateISO: t, officeId: "off_abd", visitorIdx: 19, time: "08:45", purpose: "Courtesy visit", status: "checked_out", postId: "pst_a", stayMins: 40, hostIdx: 0 });

  // ── Upcoming ───────────────────────────────────────────────────────────
  make({ dateISO: isoDate(1), officeId: "off_abd", visitorIdx: 9, time: "10:00", purpose: "Official meeting", status: "expected", postId: "pst_nsb", hostIdx: 0 });
  make({ dateISO: isoDate(1), officeId: "off_oke", visitorIdx: 6, time: "12:00", purpose: "Media / press engagement", status: "expected", hostIdx: 0 });
  make({ dateISO: isoDate(2), officeId: "off_abd", visitorIdx: 13, time: "11:30", purpose: "Constituency matter", status: "expected", postId: "pst_a", hostIdx: 1 });
  make({ dateISO: isoDate(3), officeId: "off_ogb", visitorIdx: 2, time: "09:30", purpose: "Constituency matter", status: "expected", hostIdx: 0 });

  audit.sort((a, b) => a.at.localeCompare(b.at));

  return {
    version: 1,
    settings: DEFAULT_SETTINGS,
    posts,
    offices,
    users,
    visits,
    audit,
    seededOn: t,
  };
}

/**
 * The three visitors the demo staff member registers in the walkthrough.
 * Offered on the Register Visitor form via "Fill with demo visitor".
 */
export const DEMO_REGISTRATIONS = [
  {
    fullName: "Chukwuemeka Nwosu",
    phone: "0803 512 7781",
    organisation: "Nwosu & Partners (Legal)",
    hostName: "Sen. Halima Abdulkadir",
    purpose: "Official meeting",
    time: "10:30",
    postId: "pst_a",
    notes: "Briefing on the Arbitration (Amendment) Bill.",
  },
  {
    fullName: "Folasade Ogunleye",
    phone: "0816 204 3398",
    organisation: "Coastal Agro Cooperative",
    hostName: "Aisha Bello (Chief of Staff)",
    purpose: "Constituency matter",
    time: "12:00",
    postId: "pst_a",
    notes: "",
  },
  {
    fullName: "Ibrahim Musa Garba",
    phone: "0706 881 4520",
    organisation: "Kaduna Farmers' Association",
    hostName: "Sen. Halima Abdulkadir",
    purpose: "Courtesy visit",
    time: "15:00",
    postId: "",
    notes: "Delegation lead. Two colleagues will register separately.",
  },
];
