
export interface ICreateBookingPayload {
  event_id: number;
  quantity: number;
}

export interface IUpdateBookingPayload {
  quantity: number;
}

export interface IBooking {
  id: number;
  user_id: number;
  event_id: number;
  quantity: number;
  total_price: number;
  status: "pending" | "confirmed" | "cancelled";
  created_at: Date;
}
