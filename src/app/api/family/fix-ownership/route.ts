import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find all seniors owned by this user
    const ownedSeniors = await prisma.senior.findMany({
      where: { userId }
    })

    let created = 0
    
    // For each senior, check if family membership exists, if not create OWNER membership
    for (const senior of ownedSeniors) {
      const existingMembership = await prisma.familyMembership.findUnique({
        where: {
          userId_seniorId: {
            userId: userId,
            seniorId: senior.id
          }
        }
      })

      if (!existingMembership) {
        await prisma.familyMembership.create({
          data: {
            userId: userId,
            seniorId: senior.id,
            role: 'OWNER',
            invitedBy: userId,
            status: 'ACCEPTED',
            acceptedAt: new Date()
          }
        })
        created++
      }
    }

    return NextResponse.json({ 
      message: `Fixed ${created} family memberships`,
      seniorsFound: ownedSeniors.length,
      membershipsCreated: created
    })
  } catch (error) {
    console.error('Error fixing family ownership:', error)
    return NextResponse.json({ error: 'Failed to fix family ownership' }, { status: 500 })
  }
}