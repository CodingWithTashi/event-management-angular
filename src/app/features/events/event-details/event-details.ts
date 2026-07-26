import { Component, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { EventsService } from '../../../core/services/events.service';
import { LoadingSpinner } from '../../../shared/loading-spinner/loading-spinner';

@Component({
  selector: 'app-event-details',
  imports: [RouterLink, DatePipe, LoadingSpinner],
  templateUrl: './event-details.html',
  styleUrl: './event-details.scss',
})
export class EventDetails {
  eventsService = inject(EventsService);
  id = input.required<string>();

  constructor() {
    effect(() => {
      this.eventsService.loadEventById(this.id());
    });
  }
}
