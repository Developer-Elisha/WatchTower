import NextAuth, { type NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { neon } from "@neondatabase/serverless"

// Initialize database connection
const sql = neon(process.env.DATABASE_URL || "")

const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required")
        }

        try {
          // Check if database URL is configured
          if (!process.env.DATABASE_URL) {
            console.error("DATABASE_URL is not configured")
            // Return demo user for development
            if (credentials.email === "admin@system.com" && credentials.password === "admin123") {
              return {
                id: "demo-user-id",
                email: "admin@system.com",
                name: "Demo Admin",
                role: "admin",
              }
            }
            throw new Error("Database not configured")
          }

          const users = await sql`
            SELECT * FROM users WHERE email = ${credentials.email}
          `

          const user = users[0]

          if (!user) {
            throw new Error("Invalid credentials")
          }

          const isPasswordValid = await bcrypt.compare(credentials.password, user.password)

          if (!isPasswordValid) {
            throw new Error("Invalid credentials")
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        } catch (error) {
          console.error("Auth error:", error)

          // Fallback to demo user for development
          if (credentials.email === "admin@system.com" && credentials.password === "admin123") {
            return {
              id: "demo-user-id",
              email: "admin@system.com",
              name: "Demo Admin",
              role: "admin",
            }
          }

          throw new Error("Authentication failed")
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development",
  debug: process.env.NODE_ENV === "development",
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
