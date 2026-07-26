import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Event } from '../models/event.model';
import { API_BASE_URL } from '../constants';

export type DateFilter = 'all' | 'upcoming' | 'this-week' | 'this-month';
export type PriceFilter = 'all' | 'free' | 'under-50' | '50-plus';
export type SortOption = 'date' | 'price';

const FAVORITES_KEY = 'favoriteEventIds';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private http = inject(HttpClient);

  events = signal<Event[]>([]);
  loading = signal(false);
  error = signal('');

  searchText = signal('');
  category = signal('all');
  dateFilter = signal<DateFilter>('all');
  priceFilter = signal<PriceFilter>('all');
  sortBy = signal<SortOption>('date');

  favoriteIds = signal<string[]>(this.readFavorites());

  selectedEvent = signal<Event | null>(null);
  selectedEventLoading = signal(false);
  selectedEventError = signal('');

  categories = computed(() => {
    const set = new Set(this.events().map((event) => event.category));
    return Array.from(set).sort();
  });

  filteredEvents = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const category = this.category();
    const dateFilter = this.dateFilter();
    const priceFilter = this.priceFilter();

    const filtered = this.events().filter((event) => {
      const matchesSearch = !search || event.title.toLowerCase().includes(search);
      const matchesCategory = category === 'all' || event.category === category;
      const matchesDate = this.matchesDateFilter(event.date, dateFilter);
      const matchesPrice = this.matchesPriceFilter(this.startingPrice(event), priceFilter);
      return matchesSearch && matchesCategory && matchesDate && matchesPrice;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (this.sortBy() === 'price') {
        return this.startingPrice(a) - this.startingPrice(b);
      }
      return a.date.localeCompare(b.date);
    });

    return sorted;
  });

  loadEvents() {
    this.loading.set(true);
    this.error.set('');
    this.http.get<Event[]>(`${API_BASE_URL}/events`).subscribe({
      next: (events) => {
        this.events.set(events);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load events. Please try again.');
        this.loading.set(false);
      },
    });
  }

  loadEventById(id: string) {
    this.selectedEventLoading.set(true);
    this.selectedEventError.set('');
    this.selectedEvent.set(null);
    this.http.get<Event>(`${API_BASE_URL}/events/${id}`).subscribe({
      next: (event) => {
        this.selectedEvent.set(event);
        this.selectedEventLoading.set(false);
      },
      error: () => {
        this.selectedEventError.set('Could not load this event. Please try again.');
        this.selectedEventLoading.set(false);
      },
    });
  }

  startingPrice(event: Event): number {
    return Math.min(...event.ticketTypes.map((ticketType) => ticketType.price));
  }

  isFavorite(eventId: string): boolean {
    return this.favoriteIds().includes(eventId);
  }

  toggleFavorite(eventId: string) {
    const current = this.favoriteIds();
    const updated = current.includes(eventId)
      ? current.filter((id) => id !== eventId)
      : [...current, eventId];
    this.favoriteIds.set(updated);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  }

  private matchesDateFilter(dateStr: string, filter: DateFilter): boolean {
    if (filter === 'all') {
      return true;
    }

    const today = new Date();
    const todayStr = this.formatDate(today);

    if (filter === 'upcoming') {
      return dateStr >= todayStr;
    }

    if (filter === 'this-week') {
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() + 7);
      return dateStr >= todayStr && dateStr <= this.formatDate(weekEnd);
    }

    if (filter === 'this-month') {
      const monthPrefix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      return dateStr >= todayStr && dateStr.startsWith(monthPrefix);
    }

    return true;
  }

  private matchesPriceFilter(price: number, filter: PriceFilter): boolean {
    if (filter === 'free') {
      return price === 0;
    }
    if (filter === 'under-50') {
      return price > 0 && price < 50;
    }
    if (filter === '50-plus') {
      return price >= 50;
    }
    return true;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private readFavorites(): string[] {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
}
