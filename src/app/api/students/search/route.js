import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Student from '@/models/Student';

export async function GET(request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const students = await Student.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { place: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } },
        { fatherName: { $regex: query, $options: 'i' } },
        { education: { $regex: query, $options: 'i' } },
        { year: { $regex: query, $options: 'i' } },
        { university: { $regex: query, $options: 'i' } },
      ],
    }).limit(20);
    return NextResponse.json(students);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}