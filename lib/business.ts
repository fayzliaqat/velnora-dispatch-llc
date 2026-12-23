export const business = {
  name: "Velnora Dispatch LLC",
  phone: "+1 (304) 832-9408",
  email: "velnoradispatchllc@gmail.com",
  secondary: "+13165500947",
  secondaryLabel: "(316) 550-0947",
  address: "30 N Gould St Ste R, Sheridan, WY 82801",
  hours: "24 hours a day, seven days a week",
  coverage: "Nationwide across the United States",
  secondaryVerified: true,
};
export const dial = (phone: string) => "tel:" + phone.replace(/[^+0-9]/g, "");
export const statuses = [
  "New",
  "Contacted",
  "Qualified",
  "Follow-up",
  "Onboarded",
  "Closed",
] as const;
export const approved: string[] = [
  "services/dispatch-management",
  "services/load-booking",
  "services/broker-communication",
  "services/rate-negotiation",
  "services/route-planning",
  "services/paperwork-support",
  "services/driver-support",
  "truck-types/dry-van",
  "truck-types/reefer",
  "truck-types/flatbed",
  "truck-types/step-deck",
  "truck-types/power-only",
];
export const services = {
  "broker-communication": [
    "Broker communication",
    "We coordinate with brokers on appointment times, pickup instructions and changes in transit. Tell us who should receive updates and which decisions need your approval.",
    "What should I report? Share the load reference, location and any delay as soon as you can safely do so.",
  ],
  "route-planning": [
    "Route & lane planning",
    "We plan around your empty miles, home time and equipment. Compare the trip to pickup with the chances of finding a suitable return load.",
    "Can I exclude a lane? Tell us which areas to avoid and when you need to be back.",
  ],
  "driver-support": [
    "24/7 driver support",
    "Drivers can reach us any day or night for dispatch help with late pickups, changed delivery windows and missing instructions.",
    "How do I reach dispatch? Call, text or use WhatsApp on our primary number when safely parked.",
  ],
  "load-booking": [
    "Load finding & booking",
    "Share your empty location, pickup window and preferred destination. Review the pickup, delivery appointment and full trip distance before deciding whether a load fits.",
    "Who accepts the load? Confirm who can communicate acceptance under your carrier agreement.",
  ],
  "rate-negotiation": [
    "Rate negotiation",
    "Compare the offered amount with all miles, tolls and waiting time. Discuss your minimum rate and which accessorials need written confirmation.",
    "Can a rate be guaranteed? No. Terms depend on the individual offer.",
  ],
  "broker-setup": [
    "Broker setup",
    "Ask which broker packet fields need your attention and who will confirm completion. Verify the broker independently before exchanging paperwork.",
    "Where should documents go? Use an agreed secure channel, never this inquiry form.",
  ],
  "dispatch-management": [
    "Truck dispatch services",
    "Agree on check-in times, who handles appointment changes and how delays reach the right contact. Keep a record of revised delivery instructions.",
    "What if my schedule changes? Share the new availability before reviewing the next option.",
  ],
  "paperwork-support": [
    "Invoice & paperwork assistance",
    "We help organize invoices, rate confirmations, bills of lading and delivery receipts by load. Identify missing signatures before submitting a packet.",
    "Does this include accounting or legal advice? Seek a qualified professional for those matters.",
  ],
};
export const trucks = {
  "power-only": [
    "Power only",
    "You supply the tractor and haul a trailer provided by another party. Confirm the coupling, trailer condition and insurance requirements before pickup.",
    "Where will you collect and return the trailer, and who handles delays at the drop yard?",
  ],
  "dry-van": [
    "Dry van",
    "Enclosed trailers keep general freight out of the weather. Tell us your trailer length, usable payload and door type.",
    "Will the pickup require a dock or a liftgate?",
  ],
  reefer: [
    "Reefer",
    "Temperature-controlled freight calls for a working refrigeration unit. Discuss set points, pre-cooling, washouts and appointment windows.",
    "Is the load continuous-run or start-stop?",
  ],
  flatbed: [
    "Flatbed",
    "An open platform allows side and overhead loading. Share deck length, weight limits and available securement gear.",
    "Are tarps required, and who handles loading?",
  ],
  hotshot: [
    "Hotshot",
    "A pickup and trailer combination can handle smaller shipments. Confirm legal payload and usable deck space before comparing options.",
    "How will the freight be loaded and unloaded?",
  ],
  "step-deck": [
    "Step deck",
    "A lower main deck can accommodate taller freight. Provide both deck lengths and loaded height for route discussion.",
    "Do you have ramps, and will the load fit the lower deck?",
  ],
};
export function entries(group: string) {
  return Object.entries(group === "services" ? services : trucks).filter(
    ([key]) => approved.includes(group + "/" + key),
  );
}
export const onboarding =
  "For onboarding, prepare your MC authority, DOT number, W-9, certificate of insurance and carrier information form. Include a notice of assignment if applicable. Ask dispatch for secure transfer instructions. Do not send documents with this inquiry.";
export const terms =
  "Review the official dispatch service agreement before signing. Ask for the dispatch fee structure, payment terms, cancellation policy, notice period and carrier responsibilities in writing.";
export const faqs = [
  [
    "Where and when do you provide dispatch support?",
    "We provide nationwide dispatch services across the United States with driver support 24 hours a day, seven days a week.",
  ],
  ["What is required for onboarding?", onboarding],
  ["What should I review before signing?", terms],
  [
    "How much does dispatch cost?",
    "Ask for a written fee breakdown before signing. Confirm what the fee covers, how it’s calculated and when it’s due.",
  ],
  [
    "Can I choose my lanes?",
    "Tell us where you want to run, when you need to get home and which areas you avoid. Discuss load approval and your limits before entering an agreement.",
  ],
  [
    "What equipment can I inquire about?",
    "We support dry vans, reefers, flatbeds, step decks and power-only operations. Box truck support depends on availability. We’ll discuss compatibility with you directly. An inquiry doesn’t confirm eligibility.",
  ],
  [
    "Do I need to send documents?",
    "No. Leave out banking details, insurance files, tax forms and license information. The initial conversation only needs basic contact and equipment details.",
  ],
  [
    "Does an inquiry commit me to dispatch?",
    "No. It starts a conversation. Service terms and any agreement are separate. No freight, rates or earnings are guaranteed.",
  ],
];
