import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Student from '@/models/Student';
import { verifyToken } from '@/lib/auth';

export async function GET(request) {
  const token = request.cookies.get('token')?.value;
  const decoded = verifyToken(token);

  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  try {
    // Fetch all students (add .limit(100) if needed for performance)
    const students = await Student.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ students });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}