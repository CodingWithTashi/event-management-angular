import { Component, OnInit, inject, input } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Event } from '../../../core/models/event.model';
import { Attendee } from '../../../core/models/attendee.model';
import { BookingsService } from '../../../core/services/bookings.service';

@Component({
  selector: 'app-attendee-details',
  imports: [ReactiveFormsModule],
  templateUrl: './attendee-details.html',
  styleUrl: './attendee-details.scss',
})
export class AttendeeDetails implements OnInit {
  bookingsService = inject(BookingsService);
  event = input.required<Event>();

  form = new FormArray<FormGroup>([]);

  ngOnInit() {
    const totalTickets = this.bookingsService.totalTickets(this.event());
    const existingAttendees = this.bookingsService.attendees();

    for (let i = 0; i < totalTickets; i++) {
      this.form.push(this.buildAttendeeGroup(existingAttendees[i]));
    }
  }

  get attendeeGroups() {
    return this.form.controls;
  }

  onBack() {
    this.bookingsService.goToStep(1);
  }

  onNext() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.bookingsService.attendees.set(this.form.value as Attendee[]);
    this.bookingsService.goToStep(3);
  }

  private buildAttendeeGroup(attendee?: Attendee): FormGroup {
    return new FormGroup({
      name: new FormControl(attendee?.name ?? '', {
        nonNullable: true,
        validators: Validators.required,
      }),
      email: new FormControl(attendee?.email ?? '', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      phone: new FormControl(attendee?.phone ?? '', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^[0-9]{10}$/)],
      }),
    });
  }
}
