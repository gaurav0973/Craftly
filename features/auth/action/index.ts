"use server"

import { prisma } from "@/lib/prisma"
import { auth, currentUser } from "@clerk/nextjs/server"

export async function onBoardUserToDatabase(){
    const {userId} = await auth()
    if(!userId)
        return
    const clerkUser = await currentUser()
    if(!clerkUser)
        return

    const email = clerkUser.primaryEmailAddress?.emailAddress ?? clerkUser.emailAddresses[0]?.emailAddress ?? null
    const name = clerkUser.fullName ?? ([clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null)

    // Email is unique here. A deleted account that signed up again gets a new
    // Clerk id, so release the address from the old row (its data stays put).
    if (email) {
        await prisma.user.updateMany({
            where: { email, NOT: { clerkId: userId } },
            data: { email: null },
        })
    }

    await prisma.user.upsert({
        where: { clerkId: userId },
        create:{
            clerkId: userId,
            email,
            firstName: clerkUser.firstName ?? null,
            lastName: clerkUser.lastName ?? null,
            name,
            imageUrl: clerkUser.imageUrl ?? null,
        },
        update:{
            email,
            firstName: clerkUser.firstName ?? null,
            lastName: clerkUser.lastName ?? null,
            name,
            imageUrl: clerkUser.imageUrl ?? null,
        }
    })
}


export async function getCurrentUser(){
    /**
     * find the signed-in Clerk id and then the matching database row
     */
    // auth() reads the session; currentUser() would call Clerk's API each time.
    const { userId } = await auth()
    if(!userId)
        return null

    const dbUser = await prisma.user.findUnique({
        where: { clerkId: userId }
    })
    return dbUser
}
