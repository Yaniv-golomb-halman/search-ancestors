import { Component, DestroyRef, inject, signal } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Ancestor, ApiService } from '../api.service';
import { SelectComponent } from './select.component';
import { AncestorComponent } from './ancestor.component';
import { Item, MenuItems } from './select-menu.component';

@Component({
  selector: 'app-searchable-dropdown-container',
  standalone: true,
  imports: [SelectComponent, AncestorComponent],
  template: `
    <app-select
      [searchFn]="searchFamilyMembers"
      (itemSelected)="onItemSelected($event)"
    ></app-select>

    <app-ancestor [ancestors]="ancestors()"></app-ancestor>
  `,
})
export class SearchableDropdownContainerComponent {
  private apiService = inject(ApiService);
  private destroyRef = inject(DestroyRef);

  ancestors = signal<Ancestor[]>([]);

  searchFamilyMembers = (query: string, offset: number, limit: number): Observable<MenuItems> => {
    return this.apiService.searchItems(query, offset, limit).pipe(
      map(({ familyMembers, amount }) => ({ items: familyMembers, amount })),
      catchError(() => of({ items: [], amount: 0 })),
    );
  };

  onItemSelected(item: Item): void {
    this.apiService
      .getAncestors(item.id)
      .pipe(
        catchError(() => of([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((ancestorItems) => {
        this.ancestors.set(ancestorItems);
      });
  }
}
