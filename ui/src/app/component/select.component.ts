import { debounceTime, Observable, startWith, takeUntil, tap } from 'rxjs';
import { Component, DestroyRef, inject, Input, OnInit, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Item, MenuItems, SelectMenuComponent } from './select-menu.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [ReactiveFormsModule, SelectMenuComponent],
  template: `
    <div class="select-wrapper">
      <input
        #inputElement
        type="text"
        [formControl]="searchControl"
        placeholder="Search for an item..."
        (focus)="isOpen.set(true)"
      />
      <app-select-menu
        [items]="searchResults()"
        [totalAmount]="totalAmount()"
        [itemHeight]="ITEM_HEIGHT"
        [loadAheadPx]="LOAD_AHEAD_PX"
        [open]="isOpen()"
        [anchorElement]="inputElement"
        (itemSelected)="onItemSelected($event)"
        (loadMoreItems)="loadMoreItems()"
        (closeMenu)="isOpen.set(false)"
      />
    </div>
  `,
  styles: [
    `
      .select-wrapper {
        width: 300px;
        font-family: sans-serif;
      }
      input {
        width: 100%;
        padding: 0.75rem;
        font-size: 1rem;
        border-radius: 4px;
        border: 1px solid #ccc;
        box-sizing: border-box;
      }
    `,
  ],
})
export class SelectComponent implements OnInit {
  ITEM_HEIGHT = 40;
  PAGE_SIZE = 30;
  LOAD_AHEAD_PX = 10 * this.ITEM_HEIGHT;

  @Input({ required: true }) searchFn!: (
    query: string,
    offset: number,
    limit: number,
  ) => Observable<MenuItems>;
  itemSelected = output<Item>();

  isOpen = signal(false);
  searchResults = signal<Item[]>([]);
  totalAmount = signal(0);

  searchControl = new FormControl('', { nonNullable: true });

  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        tap(() => {
          this.isOpen.set(true);
          this.searchResults.set([]);
          this.totalAmount.set(0);
        }),
        startWith(this.searchControl.value),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((searchQuery: string) => this.callSearchResultsFn(searchQuery));
  }

  callSearchResultsFn = (searchQuery: string) => {
    this.searchFn(searchQuery, 0, this.PAGE_SIZE)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ items, amount }) => {
        this.searchResults.set(items);
        this.totalAmount.set(amount);
      });
  };

  onItemSelected = (item: Item) => {
    this.itemSelected.emit(item);
    this.isOpen.set(false);
    this.searchControl.setValue(item.name, { emitEvent: false });
    this.callSearchResultsFn(item.name);
  };

  loadMoreItems = () => {
    const query = this.searchControl.value;
    const offset = this.searchResults().length;
    this.searchFn(query, offset, this.PAGE_SIZE)
      .pipe(takeUntil(this.searchControl.valueChanges), takeUntilDestroyed(this.destroyRef))
      .subscribe(({ items }) => {
        this.searchResults.update((current) => [...current, ...items]);
      });
  };
}
