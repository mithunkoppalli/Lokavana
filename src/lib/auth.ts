import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_me_in_production';

export interface JwtPayload {
  id: string;
  role: string;
}

export function generateToken(id: string, role: string): string {
  return jwt.sign({ id, role }, JWT_SECRET, {
    expiresIn: '30d',
  });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}

export function extractTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  // Alternatively, check cookies if we set JWT in cookies
  const tokenCookie = request.cookies.get('token')?.value;
  if (tokenCookie) {
    return tokenCookie;
  }

  return null;
}

export function isAuthenticated(request: NextRequest): JwtPayload | null {
  const token = extractTokenFromRequest(request);
  if (!token) return null;
  return verifyToken(token);
}
