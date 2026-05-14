import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IBooking extends Document {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  roomType: string;
  numberOfRooms: number;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  totalAmount: number;
  amountPaid: number;
  paymentId?: string;
  paymentStatus: 'pending' | 'paid' | 'cancelled';
  paymentType?: 'advance' | 'full';
  bookingStatus: 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema: Schema = new Schema(
  {
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    roomType: { type: String, required: true },
    numberOfRooms: { type: Number, required: true, default: 1 },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    numberOfGuests: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    amountPaid: { type: Number, required: true, default: 0 },
    paymentId: { type: String, index: true, sparse: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'cancelled'],
      default: 'pending',
    },
    paymentType: {
      type: String,
      enum: ['advance', 'full'],
    },
    bookingStatus: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
