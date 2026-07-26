import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { BookingsService } from '../../../core/services/bookings.service';
import { ToastService } from '../../../core/services/toast.service';
import { Booking } from '../../../core/models/booking.model';
import { LoadingSpinner } from '../../../shared/loading-spinner/loading-spinner';
import { EmptyState } from '../../../shared/empty-state/empty-state';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-bookings-list',
  imports: [DatePipe, LoadingSpinner, EmptyState, ConfirmDialog],
  templateUrl: './bookings-list.html',
  styleUrl: './bookings-list.scss',
})
export class BookingsList implements OnInit {
  bookingsService = inject(BookingsService);
  private toastService = inject(ToastService);

  bookingPendingCancel = signal<Booking | null>(null);

  ngOnInit() {
    this.bookingsService.loadBookings();
  }

  totalQuantity(booking: Booking): number {
    return booking.tickets.reduce((sum, ticket) => sum + ticket.quantity, 0);
  }

  onCancelClick(booking: Booking) {
    this.bookingPendingCancel.set(booking);
  }

  onCancelConfirmed() {
    const booking = this.bookingPendingCancel();
    if (!booking) {
      return;
    }
    this.bookingsService.cancelBooking(booking.id, () => {
      this.toastService.success('Booking cancelled.');
    });
    this.bookingPendingCancel.set(null);
  }

  onCancelDismissed() {
    this.bookingPendingCancel.set(null);
  }
}
