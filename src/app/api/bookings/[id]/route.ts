import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Booking } from '@/models/Booking';
import { isAuthenticated } from '@/lib/auth';
import { sendStatusUpdate } from '@/lib/mailer';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = isAuthenticated(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const booking = await Booking.findById(id);

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: booking }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = isAuthenticated(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();
    const booking = await Booking.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    // Send status email if booking status changed to confirmed/cancelled
    const newStatus = body.bookingStatus || body.status;
    if (newStatus && ['confirmed', 'cancelled'].includes(newStatus)) {
      try {
        await sendStatusUpdate({
          _id: String(booking._id),
          name: booking.customerName,
          email: booking.customerEmail,
          phone: booking.customerPhone,
          checkin: booking.checkInDate?.toISOString() || '',
          checkout: booking.checkOutDate?.toISOString() || '',
          guests: String(booking.numberOfGuests),
          status: newStatus,
        });
        console.log(`✅ Status email sent to ${booking.customerEmail}`);
      } catch (emailErr: any) {
        console.error("Status email failed:", emailErr.message);
      }
    }

    return NextResponse.json({ success: true, data: booking }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = isAuthenticated(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const booking = await Booking.findByIdAndDelete(id);

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: {} }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
