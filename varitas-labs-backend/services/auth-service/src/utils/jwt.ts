import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'varitas_jwt_secret_change_in_production_2024';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return payload;
  } catch (error) {
    throw new Error('Invalid token');
  }
};
