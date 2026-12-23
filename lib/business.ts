export const business = {
  name: "Velnora Dispatch LLC",
  phone: "+1 (304) 832-9408",
  email: "velnoradispatchllc@gmail.com",
  secondary: "",
  secondaryVerified: false,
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
export const approved: string[] = [];
export const services = {
  "load-booking": [
    "Load booking",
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
    "Dispatch management",
    "Agree on check-in times, who handles appointment changes and how delays reach the right contact. Keep a record of revised delivery instructions.",
    "What if my schedule changes? Share the new availability before reviewing the next option.",
  ],
  "paperwork-support": [
    "Paperwork support",
    "Organize rate confirmations, bills of lading and delivery receipts by load. Identify missing signatures before submitting a packet.",
    "Does this include accounting or legal advice? Seek a qualified professional for those matters.",
  ],
};
export const trucks = {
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
export const faqs = [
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
    "Describe your truck and trailer in the inquiry. We’ll discuss compatibility with you directly. An inquiry doesn’t confirm eligibility.",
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
