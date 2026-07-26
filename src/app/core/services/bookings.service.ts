import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Event } from '../models/event.model';
import { Booking, BookingTicket } from '../models/booking.model';
import { Attendee } from '../models/attendee.model';
import { API_BASE_URL, CURRENT_USER_ID } from '../constants';

export type BookingsFilter = 'upcoming' | 'past';

@Injectable({ providedIn: 'root' })
export class BookingsService {
  private http = inject(HttpClient);

  step = signal(1);
  ticketQuantities = signal<Record<string, number>>({});
  attendees = signal<Attendee[]>([]);

  submitting = signal(false);
  submitError = signal('');
  confirmedBooking = signal<Booking | null>(null);

  bookings = signal<Booking[]>([]);
  bookingsLoading = signal(false);
  bookingsError = signal('');
  bookingsFilter = signal<BookingsFilter>('upcoming');

  filteredBookings = computed(() => {
    const filter = this.bookingsFilter();
    const todayStr = this.today();
    return this.bookings().filter((booking) =>
      filter === 'upcoming' ? booking.eventDate >= todayStr : booking.eventDate < todayStr,
    );
  });

  totalTickets(event: Event): number {
    return event.ticketTypes.reduce(
      (sum, ticketType) => sum + (this.ticketQuantities()[ticketType.id] ?? 0),
      0,
    );
  }

  totalAmount(event: Event): number {
    return event.ticketTypes.reduce(
      (sum, ticketType) =>
        sum + (this.ticketQuantities()[ticketType.id] ?? 0) * ticketType.price,
      0,
    );
  }

  setQuantity(ticketTypeId: string, quantity: number) {
    this.ticketQuantities.update((current) => ({ ...current, [ticketTypeId]: quantity }));
  }

  goToStep(step: number) {
    this.step.set(step);
  }

  resetDraft() {
    this.step.set(1);
    this.ticketQuantities.set({});
    this.attendees.set([]);
    this.submitting.set(false);
    this.submitError.set('');
    this.confirmedBooking.set(null);
  }

  submitBooking(event: Event, attendees: Attendee[]) {
    const tickets: BookingTicket[] = event.ticketTypes
      .filter((ticketType) => (this.ticketQuantities()[ticketType.id] ?? 0) > 0)
      .map((ticketType) => ({
        type: ticketType.name,
        quantity: this.ticketQuantities()[ticketType.id],
        price: ticketType.price,
      }));

    const newBooking = {
      userId: CURRENT_USER_ID,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      tickets,
      attendees,
      totalAmount: this.totalAmount(event),
      status: 'confirmed',
      bookingDate: this.today(),
      referenceNumber: this.generateReferenceNumber(),
    };

    this.submitting.set(true);
    this.submitError.set('');

    this.http.post<Booking>(`${API_BASE_URL}/bookings`, newBooking).subscribe({
      next: (booking) => {
        this.confirmedBooking.set(booking);
        this.submitting.set(false);
      },
      error: () => {
        this.submitError.set('Could not complete your booking. Please try again.');
        this.submitting.set(false);
      },
    });
  }

  loadBookings() {
    this.bookingsLoading.set(true);
    this.bookingsError.set('');
    this.http
      .get<Booking[]>(`${API_BASE_URL}/bookings?userId=${CURRENT_USER_ID}`)
      .subscribe({
        next: (bookings) => {
          this.bookings.set(bookings);
          this.bookingsLoading.set(false);
        },
        error: () => {
          this.bookingsError.set('Could not load your bookings. Please try again.');
          this.bookingsLoading.set(false);
        },
      });
  }

  isCancellable(booking: Booking): boolean {
    return booking.status === 'confirmed' && booking.eventDate >= this.today();
  }

  cancelBooking(bookingId: string, onSuccess?: () => void) {
    this.http
      .patch<Booking>(`${API_BASE_URL}/bookings/${bookingId}`, { status: 'cancelled' })
      .subscribe({
        next: (updated) => {
          this.bookings.update((list) =>
            list.map((booking) => (booking.id === bookingId ? updated : booking)),
          );
          onSuccess?.();
        },
        error: () => {
          this.bookingsError.set('Could not cancel this booking. Please try again.');
        },
      });
  }

  private today(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private generateReferenceNumber(): string {
    const digits = Math.floor(100000 + Math.random() * 900000);
    return `BK${digits}`;
  }
}
