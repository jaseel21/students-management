import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User'; // We'll create a simple User model for auth

// Note: Create User model similarly to Student, with email, password (hashed).
// For demo, assume User exists. Add manually: new User({email:'admin@school.com', password: await bcrypt.hash('admin123', 10)}).save()

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key'; // Add to .env

export async function POST(request) {
  await dbConnect();

  try {
    const { email, password } = await request.json();

    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.password)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = jwt.sign({ userId: user._id }, SECRET_KEY, { expiresIn: '24h' });

    const response = NextResponse.json({ message: 'Login successful' });
    response.cookies.set('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' });

    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
} 