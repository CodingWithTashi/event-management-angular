import { Component, effect, inject, input } from '@angular/core';
import { EventsService } from '../../../core/services/events.service';
import { BookingsService } from '../../../core/services/bookings.service';
import { LoadingSpinner } from '../../../shared/loading-spinner/loading-spinner';
import { SelectTickets } from '../select-tickets/select-tickets';
import { AttendeeDetails } from '../attendee-details/attendee-details';
import { Confirmation } from '../confirmation/confirmation';

@Component({
  selector: 'app-booking-flow',
  imports: [LoadingSpinner, SelectTickets, AttendeeDetails, Confirmation],
  templateUrl: './booking-flow.html',
  styleUrl: './booking-flow.scss',
})
export class BookingFlow {
  eventsService = inject(EventsService);
  bookingsService = inject(BookingsService);
  id = input.required<string>();

  constructor() {
    effect(() => {
      const eventId = this.id();
      this.bookingsService.resetDraft();
      this.eventsService.loadEventById(eventId);
    });
  }
}
