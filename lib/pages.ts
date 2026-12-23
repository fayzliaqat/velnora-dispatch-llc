import { entries } from "./business";
export const pages: Record<string, string[]> = {
  "": [
    "Truck Dispatch Services for Owner-Operators",
    "Discuss dispatch support for your trucking business. Bring your equipment, preferred lanes and schedule to Velnora Dispatch LLC.",
  ],
  about: [
    "About Velnora",
    "Based in Sheridan, Wyoming, Velnora Dispatch LLC provides nationwide truck dispatch and 24/7 driver support for owner-operators and small fleets.",
    "Our purpose",
    "We want to make dispatch decisions easier to understand. A good conversation starts with the equipment you run, what it costs to move and when you need to be home.",
    "Working together",
    "Tell us how you prefer to communicate and who makes decisions for your fleet. Ask which tasks we can cover and which stay with you.",
  ],
  "why-velnora": [
    "Why Velnora",
    "Start with your operating limits. The right dispatch arrangement should fit the way you run.",
    "Your priorities",
    "A high loaded rate can look different once you count empty miles. Use our free calculator to test an offer against your own costs.",
    "Clear expectations",
    "Discuss contact preferences, acceptable lanes and load approval before committing. Ask for the scope and fees in writing.",
  ],
  "how-it-works": [
    "How it works",
    "Here’s how to start a dispatch conversation and what to clarify before you sign.",
  ],
  faq: [
    "Carrier FAQ",
    "Answers about dispatch inquiries, equipment, service terms and what to share.",
  ],
  resources: [
    "Carrier resources",
    "Compare a load offer against total miles, fuel and trip expenses with our free calculator.",
  ],
  contact: [
    "Contact us",
    "Call, email or leave a question about your trucking operation.",
  ],
  "get-started": [
    "Get started",
    "Tell us what you run and what you need from a dispatcher. This inquiry creates no contract.",
  ],
  "thank-you": [
    "Inquiry received",
    "Your information has been saved. If your plans change, call us with the updated details.",
  ],
  "privacy-policy": [
    "Privacy policy",
    "We use contact and carrier information to respond to inquiries and discuss dispatch support.",
    "What we process",
    "We store your name, phone, email, message and any company, equipment, authority or lane details you submit. Authorized staff may add notes and follow-up dates. Please omit financial and identity documents.",
    "Vendors and storage",
    "Hosting and database providers process submissions. When enabled, Cloudflare Turnstile checks browser and network signals for abuse and Resend processes email. We use short-lived hashed request identifiers for rate limits. Only administrators need our session cookie.",
    "Your choices",
    "Contact us to request access, correction or deletion. We may need to verify your request or keep records required by law. Backup copies may remain until rotation. We do not enroll you in marketing.",
  ],
  "terms-of-use": [
    "Terms of use",
    "Use this website to learn about dispatch support or request a conversation.",
    "Service terms",
    "An inquiry does not authorize us to act for a carrier. A separate agreement would govern any services. No rate, load, availability or earnings are promised.",
    "Calculator",
    "You supply the inputs. Verify expenses and contractual terms independently before accepting a load. Do not submit false details, disrupt the site or try to access private records.",
  ],
  accessibility: [
    "Accessibility",
    "We aim to make this site usable with a keyboard, assistive technology and a range of screen sizes.",
    "Report a barrier",
    "Call or email with the page address, the task you tried and the issue you encountered. We can discuss your inquiry by phone if the form is difficult to use.",
  ],
};
for (const group of ["services", "truck-types"]) {
  const list = entries(group);
  if (list.length)
    pages[group] = [
      group === "services" ? "Services" : "Truck types",
      group === "services"
        ? "From finding loads to handling invoices, our dispatch team supports drivers nationwide."
        : "Explore supported equipment. For box trucks, contact us to check availability.",
    ];
  for (const [key, [name, body, q]] of list)
    pages[group + "/" + key] = [
      name,
      body,
      group === "services" ? "Common question" : "Before dispatch",
      q,
    ];
}
