// // auth.ts
// import NextAuth from "next-auth";
// import Credentials from "next-auth/providers/credentials";

// import bcrypt from "bcrypt";
// import { prisma } from "@/lib/prisma"; 
// import { authConfig } from "./auth.config";
// // prisma, bcrypt, zod imports stay here

// export const { handlers, auth, signIn, signOut } = NextAuth({

//   ...authConfig,

//   // 1. Session config
//   session: {
//     strategy: "jwt",
//   },

//   // 2. Pages config
//   pages: {
//     signIn: '/auth/login', 
//     error: '/auth/login',  
//   },

//   // 3. Providers array
//   providers: [
//     Credentials({
//       credentials: {
//         email: { label: "Email", type: "email" },
//         password: { label: "Password", type: "password" },
//       },

//       // authorize stays inside Credentials
//       async authorize(credentials: any) {
//         if (!credentials?.email || !credentials?.password) {
//           return null;
//         }

//         const user = await prisma.user.findUnique({
//           where: {
//             email: credentials.email as string,
//           },
//         });

//         if (!user) {
//           return null;
//         }

//         const passwordCorrect = await bcrypt.compare(
//           credentials.password as string,
//           user.password
//         );

//         if (!passwordCorrect) {
//           return null;
//         }

//         return {
//           id: user.id,
//           name: user.name,
//           email: user.email,
//         };
//       },
//     }),
//   ],

//   // 4. Callbacks to inject user.id into session
//   callbacks: {
//     async jwt({ token, user }) {
//       if (user) {
//         token.id = user.id; 
//       }
//       return token;
//     },
//     async session({ session, token }) {
//       if (session.user) {
//         session.user.id = token.id as string; 
//       }
//       return session;
//     },
//   },

// });


// auth.ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,

  session: { strategy: "jwt" },

  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },

  providers: [
    Credentials({
      credentials: {
        identifier: { label: "Email or Matric Number", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials: any) {
        const identifier = String(credentials?.identifier ?? "").trim();
        const password = String(credentials?.password ?? "");
        if (!identifier || !password) return null;

        // Contains "@"  -> look up by email (users table)
        // Otherwise     -> look up by matric number (students table)
        // Either way we start from the student, so lecturers can never log in here.
        const student = await prisma.student.findFirst({
          where: identifier.includes("@")
            ? { user: { email: identifier.toLowerCase() } }
            : { matricNo: identifier.toUpperCase() },
          include: { user: true },
        });

        if (!student || student.user.role !== "STUDENT") return null;

        const passwordCorrect = await bcrypt.compare(password, student.user.passwordHash);
        if (!passwordCorrect) return null;

        const authUser = {
          id: student.user.id,
          name: student.name,
          email: student.user.email,
          studentId: student.id,
          matricNo: student.matricNo,
          level: student.currentLevel,
        };
        return authUser;
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as any;
        token.id = u.id;
        token.studentId = u.studentId;
        token.matricNo = u.matricNo;
        token.level = u.level;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const s = session.user as any;
        s.id = token.id as string;
        s.studentId = token.studentId as string;
        s.matricNo = token.matricNo as string;
        s.level = token.level as number;
      }
      return session;
    },
  },
});