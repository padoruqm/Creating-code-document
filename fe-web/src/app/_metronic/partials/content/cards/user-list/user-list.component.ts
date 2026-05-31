import { Component, Input, OnInit } from '@angular/core';
import { IconUserModel } from '../icon-user.model';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent implements OnInit {
  @Input() users: Array<IconUserModel> = [];

  constructor() { }

  ngOnInit(): void { }
}
