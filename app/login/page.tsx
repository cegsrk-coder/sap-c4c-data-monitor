import LoginForm from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <LoginForm redirectTo={from && from.startsWith("/") ? from : "/"} />
    </main>
  );
}
