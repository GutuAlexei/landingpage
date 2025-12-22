import { SignJWT, jwtVerify } from 'jose';
import { env } from '$env/dynamic/private';

const encoder = new TextEncoder();

const ISSUER = 'solidiusgrid-auth';
const AUDIENCE = 'solidiusgrid-app';

export type SessionPayload = {
    sub: string;
    email: string;
    role: string;
};

function getSecret() {
    const secret = env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured');
    }
    return encoder.encode(secret);
}

export async function createSessionToken(payload: SessionPayload) {
    return new SignJWT({
        email: payload.email,
        role: payload.role,
    })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setSubject(payload.sub)
        .setAudience(AUDIENCE)
        .setIssuer(ISSUER)
        .setExpirationTime('24h')
        .sign(getSecret());
}

export async function verifySessionToken(token: string) {
    const { payload } = await jwtVerify(token, getSecret(), {
        issuer: ISSUER,
        audience: AUDIENCE,
    });

    return {
        sub: payload.sub as string,
        email: payload.email as string,
        role: payload.role as string,
    };
}
