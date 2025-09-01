import { Component } from '@angular/core';
import { SearchableDropdownContainerComponent } from './component/searchable-dropdown-container.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  standalone: true,
  imports: [SearchableDropdownContainerComponent],
})
export class App {}
