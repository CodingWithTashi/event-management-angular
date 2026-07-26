import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Event } from '../../../core/models/event.model';

@Component({
  selector: 'app-event-card',
  imports: [RouterLink, DatePipe],
  templateUrl: './event-card.html',
  styleUrl: './event-card.scss',
})
export class EventCard {
  event = input.required<Event>();
  isFavorite = input(false);

  favoriteToggled = output<string>();

  startingPrice = computed(() => Math.min(...this.event().ticketTypes.map((t) => t.price)));

  onFavoriteClick(clickEvent: MouseEvent) {
    clickEvent.stopPropagation();
    clickEvent.preventDefault();
    this.favoriteToggled.emit(this.event().id);
  }
}
