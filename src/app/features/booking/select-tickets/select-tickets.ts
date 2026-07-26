import { Component, computed, inject, input } from '@angular/core';
import { Event } from '../../../core/models/event.model';
import { TicketType } from '../../../core/models/ticket-type.model';
import { BookingsService } from '../../../core/services/bookings.service';

@Component({
  selector: 'app-select-tickets',
  imports: [],
  templateUrl: './select-tickets.html',
  styleUrl: './select-tickets.scss',
})
export class SelectTickets {
  bookingsService = inject(BookingsService);
  event = input.required<Event>();

  totalTickets = computed(() => this.bookingsService.totalTickets(this.event()));
  totalAmount = computed(() => this.bookingsService.totalAmount(this.event()));

  quantityFor(ticketTypeId: string): number {
    return this.bookingsService.ticketQuantities()[ticketTypeId] ?? 0;
  }

  onQuantityChange(ticketType: TicketType, rawValue: string) {
    const parsed = Math.floor(Number(rawValue));
    const quantity = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), ticketType.available) : 0;
    this.bookingsService.setQuantity(ticketType.id, quantity);
  }

  onNext() {
    this.bookingsService.goToStep(2);
  }
}
