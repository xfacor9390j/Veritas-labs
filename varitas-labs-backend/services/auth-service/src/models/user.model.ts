import bcrypt from 'bcryptjs';
import db from '../database';
import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: 'student' | 'professor' | 'admin';
  university?: string;
  department?: string;
  studentId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  email: string;
  password: string;
  fullName: string;
  role: 'student' | 'professor' | 'admin';
  university?: string;
  department?: string;
  studentId?: string;
}

class UserModel {
  private static readonly SALT_ROUNDS = 10;

  static async create(userData: CreateUserData): Promise<User> {
    const { email, password, fullName, role, university, department, studentId } = userData;
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, this.SALT_ROUNDS);
    
    const query = `
      INSERT INTO users (
        id, email, password_hash, full_name, role, 
        university, department, student_id, is_active
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING 
        id, email, password_hash as "passwordHash", full_name as "fullName", 
        role, university, department, student_id as "studentId", 
        is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    const values = [
      uuidv4(),
      email.toLowerCase(),
      passwordHash,
      fullName,
      role,
      university || null,
      department || null,
      studentId || null,
      true // is_active
    ];
    
    const result = await db.query(query, values);
    return result.rows[0];
  }

  static async findByEmail(email: string): Promise<User | null> {
    const query = `
      SELECT 
        id, email, password_hash as "passwordHash", full_name as "fullName", 
        role, university, department, student_id as "studentId", 
        is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt"
      FROM users 
      WHERE email = $1 AND is_active = true
    `;
    
    const result = await db.query(query, [email.toLowerCase()]);
    return result.rows[0] || null;
  }

  static async findById(id: string): Promise<User | null> {
    const query = `
      SELECT 
        id, email, password_hash as "passwordHash", full_name as "fullName", 
        role, university, department, student_id as "studentId", 
        is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt"
      FROM users 
      WHERE id = $1 AND is_active = true
    `;
    
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  }

  static async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updateLastLogin(userId: string): Promise<void> {
    const query = `UPDATE users SET last_login = NOW() WHERE id = $1`;
    await db.query(query, [userId]);
  }
}

export default UserModel;
