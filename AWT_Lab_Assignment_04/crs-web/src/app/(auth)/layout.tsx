// route group without the sidebar (Lab 10.5)
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main id="main" className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">{children}</main>;
}
