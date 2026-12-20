// Lab 12.4: Auth.js (next-auth v5) Credentials provider against the CRS API
import NextAuth, { type DefaultSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

declare module 'next-auth' {
  interface User { role?: string; accessToken?: string; regNo?: string }
  interface Session { accessToken?: string; user: { role?: string; regNo?: string } & DefaultSession['user'] }
}
declare module '@auth/core/jwt' { interface JWT { role?: string; accessToken?: string; regNo?: string } }

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt', maxAge: 15 * 60 }, // matches the 15-minute access token
  pages: { signIn: '/login' },
  trustHost: true,
  providers: [Credentials({
    credentials: { email: {}, password: {} },
    async authorize(c) {
      const res = await fetch(`${process.env.API_URL}/api/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: c.email, password: c.password }),
      });
      if (!res.ok) return null; // null = invalid credentials
      const { accessToken, user } = await res.json();
      return { id: user.id, name: user.name, email: user.email, role: user.role, regNo: user.regNo, accessToken };
    },
  })],
  callbacks: {
    jwt({ token, user }) {
      if (user) { token.role = user.role; token.accessToken = user.accessToken; token.regNo = user.regNo; }
      return token;
    },
    session({ session, token }) {
      session.user.role = token.role as string | undefined;
      session.user.regNo = token.regNo as string | undefined;
      session.accessToken = token.accessToken as string | undefined;
      return session;
    },
    // gate 1 of 3 (middleware). Pages re-check on the server and the API enforces roles itself.
    authorized({ auth, request: { nextUrl } }) {
      const p = nextUrl.pathname;
      if (p.startsWith('/admin')) return auth?.user?.role === 'admin';
      if (p.startsWith('/dashboard') || p.startsWith('/register') || p.startsWith('/profile')) return !!auth;
      return true;
    },
  },
});
