// ILLUSTRATIVE MOCK DATA for the Round 1 static prototype.
// Every company, person, vehicle, quantity and value here is invented. Nothing is a measurement.
// `factory` is the starting state. Each walkthrough step applies a small change on top of the previous one,
// the way real gate, warehouse and dispatch events would in the product.
window.SAFEFLOW_MOCK = {
  campus: "Demo Knit Campus",
  factory: {
    name: "Factory A",
    kpi: { vehicles: 12, inbound: 17, outbound: 23, pending: 8, stock: 68, value: "৳ 42.6 L" },
    trend: { stock: [74, 73, 72, 71, 70, 69, 69, 68], outbound: [2, 5, 8, 11, 14, 17, 20, 23] },
    zones: [
      { id: "IG", name: "Import gate", kind: "GATE", dir: "IN", count: 6, x: 86, y: 130 },
      { id: "MG", name: "Main gate", kind: "GATE", dir: "IN", count: 11, x: 86, y: 340 },
      { id: "ST", name: "Import storage", kind: "WAREHOUSE", fill: 54, x: 300, y: 130 },
      { id: "RW", name: "Raw materials", kind: "WAREHOUSE", fill: 38, x: 300, y: 340 },
      { id: "PH", name: "Production", kind: "PRODUCTION", fill: 82, x: 510, y: 235 },
      { id: "PK", name: "Packaging", kind: "PACKAGING", fill: 64, x: 712, y: 130 },
      { id: "FG", name: "Finished goods", kind: "WAREHOUSE", fill: 81, x: 712, y: 340 },
      { id: "LD", name: "Loading dock", kind: "LOADING", fill: 75, x: 900, y: 340 },
      { id: "EG", name: "Export gate", kind: "GATE", dir: "OUT", count: 23, x: 914, y: 130 }
    ],
    // How goods move through the site. w = relative volume today.
    links: [
      { d: "M152 130H216", w: 9 }, { d: "M152 340H216", w: 11 }, { d: "M300 176V294", w: 6 },
      { d: "M384 130C412 130 398 218 426 218", w: 7 }, { d: "M384 340C412 340 398 252 426 252", w: 11 },
      { d: "M594 218C618 218 604 130 628 130", w: 11 }, { d: "M712 176V294", w: 11 }, { d: "M796 340H816", w: 12 }, { d: "M905 294V176", w: 12 }
    ],
    managers: { RK: "R. Karim · Inbound logistics", SA: "S. Akter · Dispatch", MH: "M. Hossain · Warehouse" },
    vehicles: [
      { id: "V-102", reg: "DM-TA-11-4821", type: "Truck", company: "Eastern Yarn Ltd", driver: "A. Mia", licence: "VALID", expires: "14 Mar 2027", state: "Unloading", at: "RW", cargo: "Cotton yarn 30s · 12 t", ship: "IN-2041", manager: "RK", since: "14:02" },
      { id: "V-118", reg: "DM-TA-13-0934", type: "Truck", company: "Meghna Fibres", driver: "S. Islam", licence: "VALID", expires: "02 Aug 2027", state: "Checked in", at: "MG", cargo: "Polyester fibre · 8 t", ship: "IN-2043", manager: "RK", since: "14:24" },
      { id: "V-135", reg: "DM-TA-13-8875", type: "Truck", company: "Bay Polymers", driver: "F. Ahmed", licence: "VALID", expires: "18 Apr 2027", state: "Unloading", at: "ST", cargo: "Elastane · 2.5 t", ship: "IN-2044", manager: "RK", since: "14:20" },
      { id: "V-104", reg: "DM-TA-15-7730", type: "Truck", company: "Padma Freight", driver: "R. Ali", licence: "VALID", expires: "21 Jan 2027", state: "Loading", at: "LD", cargo: "Polo shirts · 4,800 pcs", ship: "D-204", manager: "SA", since: "13:48" },
      { id: "V-127", reg: "DM-TA-14-3306", type: "Truck", company: "Jamuna Carriers", driver: "M. Khan", licence: "EXPIRING", expires: "11 Dec 2026", state: "Waiting to load", at: "LD", cargo: "Empty, collecting D-206", ship: "D-206", manager: "SA", since: "14:29" },
      { id: "V-140", reg: "DM-TA-16-1042", type: "Truck", company: "Jamuna Carriers", driver: "N. Roy", licence: "VALID", expires: "30 Sep 2027", state: "Checked in", at: "MG", cargo: "Empty, collecting D-207", ship: "D-207", manager: "SA", since: "14:10" },
      { id: "V-122", reg: "DM-TA-12-6641", type: "Truck", company: "Factory fleet", driver: "H. Sarker", licence: "VALID", expires: "05 May 2027", state: "Loading transfer", at: "ST", cargo: "Cotton yarn 30s · 4 t", ship: null, manager: "MH", since: "Fleet" },
      { id: "F-07", reg: "Fleet F-07", type: "Forklift", company: "Factory fleet", driver: "P. Das", licence: "VALID", expires: "Inspection due Feb 2027", state: "Working", at: "PH", cargo: "Work in progress · 2 pallets", ship: null, manager: "MH", since: "Fleet" },
      { id: "F-03", reg: "Fleet F-03", type: "Forklift", company: "Factory fleet", driver: "B. Paul", licence: "VALID", expires: "Inspection due Jan 2027", state: "Working", at: "PK", cargo: "Packed cartons · 1 pallet", ship: null, manager: "MH", since: "Fleet" },
      { id: "F-11", reg: "Fleet F-11", type: "Forklift", company: "Factory fleet", driver: "L. Biswas", licence: "VALID", expires: "Inspection due Mar 2027", state: "Working", at: "RW", cargo: "Polyester fibre · 1 pallet", ship: null, manager: "MH", since: "Fleet" },
      { id: "F-05", reg: "Fleet F-05", type: "Forklift", company: "Factory fleet", driver: "D. Barua", licence: "VALID", expires: "Inspection due Dec 2026", state: "Working", at: "FG", cargo: "Polo shirts · 1 pallet", ship: "D-204", manager: "SA", since: "Fleet" },
      { id: "S-02", reg: "Fleet S-02", type: "Shuttle", company: "Factory fleet", driver: "O. Faruk", licence: "VALID", expires: "27 Jul 2027", state: "Staff shuttle", at: "PH", cargo: "Staff shuttle", ship: null, manager: "MH", since: "Fleet" }
    ],
    inbound: [
      { id: "IN-2041", vehicle: "V-102", party: "Eastern Yarn Ltd", product: "Cotton yarn 30s", qty: "12 t", country: "China", time: "14:02", to: "RW", status: "Unloading" },
      { id: "IN-2043", vehicle: "V-118", party: "Meghna Fibres", product: "Polyester fibre", qty: "8 t", country: "India", time: "14:24", to: "RW", status: "Arrived" },
      { id: "IN-2044", vehicle: "V-135", party: "Bay Polymers", product: "Elastane", qty: "2.5 t", country: "Malaysia", time: "14:20", to: "ST", status: "Unloading" },
      { id: "IN-2046", vehicle: null, party: "Karnaphuli Chemicals", product: "Reactive dyes", qty: "1.8 t", country: "China", time: "ETA 14:35", to: "ST", status: "Scheduled" },
      { id: "IN-2048", vehicle: null, party: "Deccan Threads", product: "Sewing thread", qty: "600 cones", country: "India", time: "ETA 16:10", to: "RW", status: "Scheduled" }
    ],
    outbound: [
      { id: "D-204", vehicle: "V-104", party: "Gulf Apparel Trading", product: "Polo shirts", qty: "4,800 pcs", country: "UAE", time: "Due 16:30", status: "At risk" },
      { id: "D-201", vehicle: null, party: "Kolkata Garments", product: "Knit T-shirts", qty: "9,600 pcs", country: "India", time: "Left 14:27", status: "Dispatched" },
      { id: "D-206", vehicle: "V-127", party: "Himal Retail", product: "Hoodies", qty: "2,400 pcs", country: "Nepal", time: "Due 17:15", status: "Preparing" },
      { id: "D-207", vehicle: "V-140", party: "Gulf Apparel Trading", product: "Kids wear", qty: "3,000 pcs", country: "UAE", time: "Due 18:00", status: "Pending" },
      { id: "D-198", vehicle: null, party: "Kolkata Garments", product: "Leggings", qty: "6,000 pcs", country: "India", time: "13:05", status: "Delivered" }
    ],
    inventory: [
      { sku: "RM-YRN-30", name: "Cotton yarn 30s", cat: "Raw material", wh: "RW", qty: "18.4 t", level: 38, status: "LOW", note: "Reaches critical level in about 3 days at current use" },
      { sku: "RM-PES-01", name: "Polyester fibre", cat: "Raw material", wh: "RW", qty: "22.0 t", level: 61, status: "OK", note: "8 t arriving on IN-2043" },
      { sku: "RM-ELA-02", name: "Elastane", cat: "Raw material", wh: "ST", qty: "1.1 t", level: 22, status: "CRITICAL", note: "Below reorder level; 2.5 t being unloaded from IN-2044" },
      { sku: "RM-DYE-07", name: "Reactive dyes", cat: "Raw material", wh: "ST", qty: "0.9 t", level: 27, status: "LOW", note: "Resupply IN-2046 due this afternoon" },
      { sku: "FG-TEE-11", name: "Knit T-shirts", cat: "Finished goods", wh: "FG", qty: "41,200 pcs", level: 81, status: "OK", note: "9,600 pcs dispatched today" },
      { sku: "FG-POL-04", name: "Polo shirts", cat: "Finished goods", wh: "FG", qty: "9,100 pcs", level: 57, status: "OK", note: "4,800 pcs reserved for D-204" }
    ],
    attention: [
      { id: "d204", sev: "WARNING", module: "Delivery", what: "Delivery D-204 to the UAE may miss its 16:30 dispatch", why: "Loading is about 20 minutes behind plan.", action: "Give bay 2 priority and release V-104 as soon as loading ends.", ref: "vehicle:V-104" },
      { id: "yarn", sev: "WARNING", module: "Inventory", what: "Cotton yarn 30s reaches critical stock in about 3 days", why: "Daily use is running ahead of deliveries.", action: "Confirm IN-2041 is stored today and raise the next purchase order.", ref: "zone:RW" },
      { id: "v127", sev: "INFO", module: "Compliance", what: "Licence for truck V-127 expires in 12 days", why: "It is assigned to delivery D-206.", action: "Notify Jamuna Carriers.", ref: "vehicle:V-127" }
    ],
    timeline: [
      ["14:29", "Gate in", "V-127 entered through the Main gate · collecting D-206"],
      ["14:27", "Gate out", "D-201 left through the Export gate · 9,600 pcs to India"],
      ["14:24", "Gate in", "V-118 entered through the Main gate · IN-2043"],
      ["14:20", "Gate in", "V-135 entered through the Import gate · IN-2044"],
      ["14:12", "Inventory", "Elastane fell below its reorder level"],
      ["14:02", "Warehouse", "IN-2041 unloading started at Raw materials"],
      ["13:05", "Delivery", "D-198 delivered · India"]
    ],
    gatelog: [
      { t: "14:29", dir: "IN", vehicle: "V-127", company: "Jamuna Carriers", cargo: "Empty, collecting D-206", gate: "Main gate", check: "EXPIRING" },
      { t: "14:27", dir: "OUT", vehicle: "V-109", company: "Padma Freight", cargo: "Knit T-shirts · 9,600 pcs · D-201", gate: "Export gate", check: "VALID" },
      { t: "14:24", dir: "IN", vehicle: "V-118", company: "Meghna Fibres", cargo: "Polyester fibre · 8 t · IN-2043", gate: "Main gate", check: "VALID" },
      { t: "14:20", dir: "IN", vehicle: "V-135", company: "Bay Polymers", cargo: "Elastane · 2.5 t · IN-2044", gate: "Import gate", check: "VALID" },
      { t: "14:10", dir: "IN", vehicle: "V-140", company: "Jamuna Carriers", cargo: "Empty, collecting D-207", gate: "Main gate", check: "VALID" },
      { t: "14:02", dir: "IN", vehicle: "V-102", company: "Eastern Yarn Ltd", cargo: "Cotton yarn 30s · 12 t · IN-2041", gate: "Import gate", check: "VALID" },
      { t: "13:48", dir: "IN", vehicle: "V-104", company: "Padma Freight", cargo: "Empty, collecting D-204", gate: "Main gate", check: "VALID" },
      { t: "13:05", dir: "OUT", vehicle: "V-096", company: "Padma Freight", cargo: "Leggings · 6,000 pcs · D-198", gate: "Export gate", check: "VALID" },
      { t: "12:41", dir: "OUT", vehicle: "V-088", company: "Jamuna Carriers", cargo: "Knit T-shirts · 7,200 pcs · D-195", gate: "Export gate", check: "VALID" }
    ],
    trade: { imports: [["China", 38], ["India", 21], ["Malaysia", 12]], exports: [["India", 42], ["UAE", 31], ["Nepal", 18]] },
    review: {
      hours: ["06", "07", "08", "09", "10", "11", "12", "13", "14", "15"],
      vin: [1, 3, 2, 2, 1, 2, 1, 2, 3, 0], vout: [0, 2, 3, 3, 2, 3, 2, 3, 4, 1],
      received: [["Cotton yarn 30s", "12 t", "China"], ["Polyester fibre", "8 t", "India"], ["Elastane", "2.5 t", "Malaysia"], ["Carton boxes", "4,000 pcs", "Bangladesh"]],
      dispatched: [["Knit T-shirts", "16,800 pcs", "India"], ["Leggings", "6,000 pcs", "India"], ["Polo shirts", "4,800 pcs", "UAE"], ["Hoodies", "1,200 pcs", "Nepal"]],
      managers: [["S. Akter · Dispatch", 24, 17], ["R. Karim · Inbound logistics", 17, 14], ["M. Hossain · Warehouse", 21, 19]],
      stats: [["16 / 24", "Deliveries dispatched"], ["93%", "Dispatched on time"], ["47 min", "Average time on site"], ["1", "Vehicle held at gate"], ["৳ 47.9 L", "Value dispatched"]]
    }
  },
  steps: [
    { label: "Site overview", clock: "14:30", narration: "One screen for the whole factory: what is coming in, what is going out, what is in stock, and what needs attention." },
    { label: "Gate check", clock: "14:36", narration: "A truck with an expired licence arrives. The gate check holds it, and the shipment it carries is flagged.",
      apply(d) {
        d.kpi.vehicles++;
        d.vehicles.push({ id: "V-131", reg: "CM-TA-08-2217", type: "Truck", company: "Karnaphuli Chemicals", driver: "J. Uddin", licence: "EXPIRED", expires: "12 Nov 2026", state: "Held at gate", at: "MG", cargo: "Reactive dyes · 1.8 t", ship: "IN-2046", manager: "RK", since: "14:36" });
        Object.assign(d.inbound.find((s) => s.id === "IN-2046"), { vehicle: "V-131", time: "14:36", status: "Held" });
        d.inventory.find((p) => p.sku === "RM-DYE-07").note = "Resupply IN-2046 is held at the gate";
        d.attention.unshift({ id: "v131", sev: "CRITICAL", module: "Compliance", what: "Truck V-131 is held at the Main gate: licence expired on 12 Nov", why: "It carries reactive dyes for IN-2046, and dye stock is already low.", action: "Ask the carrier for a compliant vehicle, or approve a supervised transfer at the gate.", ref: "vehicle:V-131" });
        d.timeline.unshift(["14:36", "Compliance", "V-131 held at the Main gate · licence expired"]);
        d.gatelog.unshift({ t: "14:36", dir: "HELD", vehicle: "V-131", company: "Karnaphuli Chemicals", cargo: "Reactive dyes · 1.8 t · IN-2046", gate: "Main gate", check: "EXPIRED" });
      } },
    { label: "Stock received", clock: "14:52", narration: "Unloading finishes. Stock rises on its own, the low-stock warning clears, and the empty truck checks out.",
      apply(d) {
        d.kpi.vehicles--; d.kpi.stock = 71; d.trend.stock.push(71);
        d.vehicles = d.vehicles.filter((v) => v.id !== "V-102");
        d.inbound.find((s) => s.id === "IN-2041").status = "Stored";
        Object.assign(d.inventory.find((p) => p.sku === "RM-YRN-30"), { qty: "30.4 t", level: 63, status: "OK", note: "12 t received today on IN-2041" });
        d.zones.find((z) => z.id === "RW").fill = 52;
        d.attention = d.attention.filter((a) => a.id !== "yarn");
        d.timeline.unshift(["14:52", "Gate out", "V-102 left empty through the Main gate"], ["14:49", "Inventory", "Cotton yarn 30s: +12 t stored at Raw materials · IN-2041"]);
        d.gatelog.unshift({ t: "14:52", dir: "OUT", vehicle: "V-102", company: "Eastern Yarn Ltd", cargo: "Empty · IN-2041 stored", gate: "Main gate", check: "VALID" });
      } },
    { label: "Delivery dispatched", clock: "15:18", narration: "Delivery D-204 is loaded and leaves. Outbound count, export figures, stock and value all update together.",
      apply(d) {
        d.kpi.vehicles--; d.kpi.outbound = 24; d.kpi.pending = 7; d.kpi.value = "৳ 47.9 L"; d.trend.outbound.push(24);
        d.vehicles = d.vehicles.filter((v) => v.id !== "V-104");
        Object.assign(d.outbound.find((s) => s.id === "D-204"), { vehicle: null, time: "Left 15:18", status: "Dispatched" });
        Object.assign(d.inventory.find((p) => p.sku === "FG-POL-04"), { qty: "4,300 pcs", level: 41, note: "4,800 pcs dispatched today on D-204" });
        d.zones.find((z) => z.id === "FG").fill = 77; d.zones.find((z) => z.id === "EG").count = 24;
        d.trade.exports.find((c) => c[0] === "UAE")[1] = 32;
        d.attention = d.attention.filter((a) => a.id !== "d204");
        d.timeline.unshift(["15:18", "Gate out", "D-204 left through the Export gate · 4,800 pcs to the UAE"]);
        d.gatelog.unshift({ t: "15:18", dir: "OUT", vehicle: "V-104", company: "Padma Freight", cargo: "Polo shirts · 4,800 pcs · D-204", gate: "Export gate", check: "VALID" });
      } },
    { label: "Daily review", clock: "15:20", view: "review", narration: "The review pulls the same records together: vehicles in and out by hour, goods received and dispatched, trade by country, and who handled what." }
  ]
};
