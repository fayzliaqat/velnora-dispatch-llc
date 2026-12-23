import AdminForm from "@/components/admin";
export const metadata = { title: "Owner sign-in", robots: { index: false } };
export default function Login() {
  return (
    <div className="wrap admin">
      <h1>Owner sign-in</h1>
      <AdminForm action="login" />
      <p>
        Lost access? Contact your account administrator for identity
        verification and credential recovery.
      </p>
    </div>
  );
}
