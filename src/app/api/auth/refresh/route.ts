import { NextRequest, NextResponse } from 'next/server'
import jwt, { JwtPayload } from 'jsonwebtoken'

export async function POST(req: NextRequest) {
  const { refreshToken } = await req.json()

  try {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET!) as JwtPayload

    // TODO DB에서 refreshToken 유효성 체크 (예: Redis)

    const accessTokenExpiresInSec = parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN || "900");
    const refreshTokenExpiresInSec = parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN || "43200");

    const newAccessToken = jwt.sign(
      { sub: payload.sub },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: accessTokenExpiresInSec }
    )

    const newRefreshToken = jwt.sign(
      { sub: payload.sub },
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: refreshTokenExpiresInSec }
    )

    // TODO 기존 refreshToken 폐기 + 새 refreshToken 저장

    return NextResponse.json({ accessToken: newAccessToken, refreshToken: newRefreshToken, expiresIn: accessTokenExpiresInSec * 1000 })
  } catch (err) {
    console.error('Refresh 실패', err)
    return NextResponse.json({ message: 'RefreshToken 만료 또는 유효하지 않음' }, { status: 401 })
  }
}