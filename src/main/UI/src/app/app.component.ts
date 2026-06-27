import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from 'rxjs';


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})

// This is the main Angular component class for your page.
// "implements OnInit" means Angular will run ngOnInit() when the page loads.
export class AppComponent implements OnInit {

  // This lets HttpClient usage anywhere in this class.
  constructor(private httpClient: HttpClient) {}

  // Base URL for Spring Boot backend.
  private baseURL: string = 'http://localhost:8080';

  // Existing URL used to GET room reservation data.
  private getUrl: string = this.baseURL + '/room/reservation/v1/';

  // Existing URL used to POST a reservation.
  private postUrl: string = this.baseURL + '/room/reservation/v1';

  // Tracks whether the form was submitted.
  public submitted!: boolean;

  // FormGroup holds the checkin and checkout form controls.
  roomsearch!: FormGroup;

  // Stores the list of rooms returned from the backend.
  rooms!: Room[];

  // Stores the reservation request before sending it.
  request!: ReserveRoomRequest;

  // Stores the current check-in date typed by the user.
  currentCheckInVal!: string;

  // Stores the current check-out date typed by the user.
  currentCheckOutVal!: string;

  // This array stores the English and French welcome messages
  // returned from Java REST endpoint: /api/welcome
  welcomeMessages: string[] = [];

  // Task B 3b
  // Stores the ET, MT, and UTC presentation times
  // returned from Java REST endpoint: /api/presentation-times
  presentationTimes: any;

  // ngOnInit runs automatically when this component first loads.
  ngOnInit() {

    // Create the room search form with two fields.
    this.roomsearch = new FormGroup({
      checkin: new FormControl(' '),
      checkout: new FormControl(' ')
    });

    // Get notified whenever the form values change.
    const roomsearchValueChanges$ = this.roomsearch.valueChanges;

    // Save the current form values into variables
    // so they can be used later in the room search and reservation request.
    roomsearchValueChanges$.subscribe(x => {
      this.currentCheckInVal = x.checkin;
      this.currentCheckOutVal = x.checkout;
    });

    // code for task B 1b:
    // Call the Spring Boot endpoint that returns both
    // the English and French welcome messages.
    // The returned data is a string array.
    this.httpClient.get<string[]>(this.baseURL + '/api/welcome')
      .subscribe(data => {
        // Save the returned array into welcomeMessages
        // so the HTML page can display each message.
        this.welcomeMessages = data;
      });

    // Task B 3b:
    // Call the Spring Boot endpoint that returns the presentation
    // times in ET, MT, and UTC.
    this.httpClient.get<any>(this.baseURL + '/api/presentation-times')
      .subscribe(data => {
        this.presentationTimes = data;
      });
  }

  // This runs when the room search form is submitted.
  onSubmit({ value, valid }: { value: Roomsearch, valid: boolean }) {

    // Call the backend to get available rooms.
    this.getAll().subscribe(
      rooms => {
        // The returned object contains the room list.
        // This line extracts the first value and stores it as Room[].
        console.log(Object.values(rooms)[0]);
        this.rooms = <Room[]>Object.values(rooms)[0];
      }
    );
  }

  // This runs when the user clicks to reserve a room.
  reserveRoom(value: string) {

    // Create a reservation request object using the room ID
    // and the currently selected check-in/check-out dates.
    this.request = new ReserveRoomRequest(
      value,
      this.currentCheckInVal,
      this.currentCheckOutVal
    );

    // Send the reservation to the backend.
    this.createReservation(this.request);
  }

  // Sends a reservation to the backend using POST.
  createReservation(body: ReserveRoomRequest) {

    // Converts the body to JSON text.
    let bodyString = JSON.stringify(body);

    let headers = new Headers({ 'Content-Type': 'application/json' });

    // These are the options sent with the POST request.
    const options = {
      headers: new HttpHeaders().append('key', 'value'),
    }

    // Send the POST request to create the reservation.
    // The response is printed to the browser console.
    this.httpClient.post(this.postUrl, body, options)
      .subscribe(res => console.log(res));
  }

  // Gets room data from the backend based on selected dates.
  getAll(): Observable<any> {

    // Builds the URL with checkin and checkout query parameters.
    return this.httpClient.get(
      this.baseURL + '/room/reservation/v1?checkin=' + this.currentCheckInVal + '&checkout=' + this.currentCheckOutVal,
      { responseType: 'json' }
    );
  }
}

// Interface for the room search form values.
export interface Roomsearch {
  checkin: string;
  checkout: string;
}

// Interface describing a Room object returned from the backend.
export interface Room {
  id: string;
  roomNumber: string;
  price: number;
  links: string;
}

// Class used when sending a reservation request to the backend.
export class ReserveRoomRequest {
  roomId: string;
  checkin: string;
  checkout: string;

  constructor(
    roomId: string,
    checkin: string,
    checkout: string
  ) {
    this.roomId = roomId;
    this.checkin = checkin;
    this.checkout = checkout;
  }
}
