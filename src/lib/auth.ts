import { JWT_SECRET } from '@/constants'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

export async function encrypt(payload: any) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1d')
    .sign(new TextEncoder().encode(process.env.JWT_SECRET))

  return token
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(
    input,
    new TextEncoder().encode(process.env.JWT_SECRET)
  )
  return payload
}

export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) return null
  try {
    const payload = await decrypt(token)
    return payload
  } catch (err) {
    return null
  }
}

export async function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get('token')?.value
  if (!token) return null
  try {
    const payload = await decrypt(token)
    return payload
  } catch (err) {
    return null
  }
}
