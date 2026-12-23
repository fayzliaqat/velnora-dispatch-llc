import { z } from "zod";
import { statuses } from "./business";
const short = z
  .string()
  .trim()
  .max(120)
  .regex(/^[^<>\u0000-\u001f]*$/);
const required = short.min(1);
const common = {
  id: z.uuid(),
  name: required,
  email: z.email().max(254),
  phone: z
    .string()
    .regex(/^\+?[0-9 ()-]{7,24}$/)
    .refine((v) => /^1?\d{10}$/.test(v.replace(/\D/g, ""))),
  consent: z.literal(true),
  message: z
    .string()
    .trim()
    .max(1500)
    .regex(/^[^<>\x00]*$/),
  token: z.string().max(2048),
  website: z.literal(""),
};
export const inquiry = z.discriminatedUnion("kind", [
  z.strictObject({
    ...common,
    kind: z.literal("contact"),
    message: common.message.min(1),
  }),
  z.strictObject({
    ...common,
    kind: z.literal("carrier"),
    company: short,
    equipment: required,
    trucks: z.coerce.number().int().min(1).max(9999),
    lanes: required,
    authority: short,
    identifier: short.regex(/^(?:(?:MC|DOT|USDOT)?[ -]?\d{1,12})?$/i),
    method: z.enum(["Email", "Phone"]),
    availability: short,
    interests: short,
  }),
]);
export const edit = z.strictObject({
  id: z.uuid(),
  status: z.enum(statuses),
  follow: z.union([z.iso.date(), z.literal("")]),
  note: z.string().trim().max(1500),
});
export const login = z.strictObject({
  email: z.email().max(254),
  password: z.string().min(14).max(128),
  code: z.string().regex(/^\d{6}$/),
});
export const fields = [
  "Loaded miles",
  "Deadhead miles",
  "Load payment ($)",
  "Fuel price ($/gal)",
  "Fuel efficiency (MPG)",
  "Tolls ($)",
  "Other costs ($)",
  "Dispatch fee (%)",
];
export function estimate(values: string[]) {
  if (
    values.length !== 8 ||
    values.some((v, i) =>
      !v ? [0, 2, 3, 4].includes(i) : !/^\d{1,7}(\.\d{1,3})?$/.test(v),
    )
  )
    return;
  const [loaded, dead, pay, price, mpg, tolls, other, percent] =
    values.map(Number);
  if (!loaded || !mpg || percent > 100) return;
  const miles = loaded + dead,
    fuel = (miles / mpg) * price,
    fee = (pay * percent) / 100;
  return [
    miles,
    pay / loaded,
    pay / miles,
    fuel,
    fee,
    pay - fuel - fee - tolls - other,
  ];
}
export function csv(value: unknown) {
  const v = String(value ?? "");
  return (
    '"' +
    (/^[\s\uFEFF]*[=+@\-\t\r\n＝＋－＠]/.test(v) ? "'" : "") +
    v.replaceAll('"', '""') +
    '"'
  );
}
