import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User'; // Import the User model

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key'; // Ensure this is in .env.local

export async function POST(request) {
  await dbConnect();

  try {
    // const { email, password } = await request.json();
    const email="thashfeeq123@gmail.com";
    const password="111"

    // Basic validation
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 409 });
    }

    // Create new user (hashing happens in pre-save hook)
    const user = new User({ email, password });
    await user.save();

    // Optionally, generate and set JWT token for auto-login after signup
    const token = jwt.sign({ userId: user._id }, SECRET_KEY, { expiresIn: '24h' });

    const response = NextResponse.json({ message: 'User created successfully', userId: user._id });
    response.cookies.set('token', token, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production', 
      sameSite: 'strict' 
    });

    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}