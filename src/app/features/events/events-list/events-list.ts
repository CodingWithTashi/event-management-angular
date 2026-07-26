import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EventsService } from '../../../core/services/events.service';
import { EventCard } from '../event-card/event-card';
import { LoadingSpinner } from '../../../shared/loading-spinner/loading-spinner';
import { EmptyState } from '../../../shared/empty-state/empty-state';

@Component({
  selector: 'app-events-list',
  imports: [FormsModule, EventCard, LoadingSpinner, EmptyState],
  templateUrl: './events-list.html',
  styleUrl: './events-list.scss',
})
export class EventsList implements OnInit {
  eventsService = inject(EventsService);

  ngOnInit() {
    this.eventsService.loadEvents();
  }

  onFavoriteToggled(eventId: string) {
    this.eventsService.toggleFavorite(eventId);
  }
}
