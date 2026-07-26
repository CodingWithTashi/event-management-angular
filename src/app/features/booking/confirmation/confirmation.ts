import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Event } from '../../../core/models/event.model';
import { BookingsService } from '../../../core/services/bookings.service';

@Component({
  selector: 'app-confirmation',
  imports: [RouterLink, DatePipe],
  templateUrl: './confirmation.html',
  styleUrl: './confirmation.scss',
})
export class Confirmation {
  bookingsService = inject(BookingsService);
  event = input.required<Event>();

  selectedTickets = computed(() =>
    this.event()
      .ticketTypes.map((ticketType) => ({
        ticketType,
        quantity: this.bookingsService.ticketQuantities()[ticketType.id] ?? 0,
      }))
      .filter((row) => row.quantity > 0),
  );

  totalAmount = computed(() => this.bookingsService.totalAmount(this.event()));

  onBack() {
    this.bookingsService.goToStep(2);
  }

  onConfirm() {
    this.bookingsService.submitBooking(this.event(), this.bookingsService.attendees());
  }
}
