import {
  Component,
  effect,
  ElementRef,
  HostListener,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

export interface Item {
  id: string;
  name: string;
}

export interface MenuItems {
  items: Item[];
  amount: number;
}

export interface ActiveItem {
  id: string | null;
  index: number;
}

@Component({
  selector: 'app-select-menu',
  standalone: true,
  template: `
    @if (open()) {
      <div
        #dropdownContainer
        class="dropdown"
        (scroll)="onScroll($event)"
        [style]="{
          top: menuPosition().top + 'px',
          left: menuPosition().left + 'px',
          width: menuPosition().width + 'px',
        }"
      >
        @for (item of items(); track item.id; let i = $index) {
          <div
            class="dropdown-item"
            [style.height.px]="itemHeight()"
            [class.active]="i === activeItem().index"
            (click)="onClickItem(item)"
          >
            {{ item.name }}
          </div>
        }
        @if (items().length === 0) {
          <div class="dropdown-item" style="height: 50px">No results found.</div>
        }
      </div>
    }
  `,
  styles: [
    `
      .dropdown {
        position: absolute;
        background: white;
        border: 1px solid #ccc;
        border-radius: 0 0 4px 4px;
        max-height: 200px;
        overflow-y: auto;
        z-index: 1000;
      }
      .dropdown-item {
        display: flex;
        align-items: center;
        padding: 0 0.75rem;
        cursor: pointer;
        box-sizing: border-box;
      }
      .dropdown-item:hover,
      .dropdown-item.active {
        background-color: #f0f0f0;
      }
    `,
  ],
})
export class SelectMenuComponent {
  items = input.required<Item[]>();
  totalAmount = input.required<number>();
  itemHeight = input<number>(40);
  loadAheadPx = input<number>(400);
  open = input<boolean>(false);
  anchorElement = input<HTMLElement | null>(null);

  itemSelected = output<Item>();
  loadMoreItems = output<void>();
  closeMenu = output<void>();

  dropdownContainer = viewChild<ElementRef<HTMLDivElement>>('dropdownContainer');

  activeItem = signal<ActiveItem>({ id: null, index: -1 });

  menuPosition = signal<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 0,
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.updateMenuPosition();
      }
    });

    effect(() => {
      const activeItem = this.activeItem();
      if (!activeItem.id) return;

      const arrayInactiveItemPosition = this.items()[activeItem.index];
      if (arrayInactiveItemPosition?.id !== activeItem.id) {
        this.activeItem.set({ id: null, index: -1 });
      }
    });
  }

  updateMenuPosition = () => {
    const anchor = this.anchorElement();
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    this.menuPosition.set({
      top: rect.bottom,
      left: rect.left,
      width: rect.width,
    });
  };

  onClickItem = (item: Item) => {
    this.itemSelected.emit(item);
  };

  onScroll = (event: Event) => {
    const el = event.target as HTMLElement;
    const nearBottom = el.scrollHeight - el.clientHeight - el.scrollTop < this.loadAheadPx();
    const totalLoaded = this.items().length;
    const totalAvailable = this.totalAmount();

    if (nearBottom && totalLoaded < totalAvailable) {
      this.loadMoreItems.emit();
    }
  };

  // better option is to use ResizeObserver
  @HostListener('window:resize')
  @HostListener('window:scroll')
  onWindowChange = () => {
    if (this.open()) {
      this.updateMenuPosition();
    }
  };

  @HostListener('document:click', ['$event'])
  onDocumentClick = (event: MouseEvent) => {
    if (!this.open()) return;
    const target = event.target as HTMLElement;
    const inMenu = !!this.dropdownContainer()?.nativeElement.contains(target);
    const inAnchor = !!this.anchorElement()?.contains(target);

    if (!inMenu && !inAnchor) {
      this.closeMenu.emit();
      this.activeItem.set({ id: null, index: -1 });
    }
  };

  @HostListener('document:keydown.escape')
  onEscape = () => {
    if (!this.open()) return;
    this.closeMenu.emit();
    this.activeItem.set({ id: null, index: -1 });
  };

  @HostListener('document:keydown.arrowdown', ['$event'])
  onArrowDown = (event: Event) => {
    const items = this.items();
    const activeItem = this.activeItem();
    if (!this.open() || items.length === 0 || activeItem.index === items.length - 1) return;

    event.preventDefault();
    const nextIndex = activeItem.index + 1;
    this.activeItem.set({ id: items[nextIndex].id, index: nextIndex });
    this.scrollActiveItemIntoView();
  };

  @HostListener('document:keydown.arrowup', ['$event'])
  onArrowUp = (event: Event) => {
    const items = this.items();
    const activeItem = this.activeItem();
    if (!this.open() || items.length === 0 || activeItem.index <= 0) return;

    event.preventDefault();
    const prevIndex = activeItem.index - 1;
    this.activeItem.set({ id: items[prevIndex].id, index: prevIndex });
    this.scrollActiveItemIntoView();
  };

  @HostListener('document:keydown.enter', ['$event'])
  onEnter = (event: Event) => {
    if (!this.open()) return;
    event.preventDefault();

    const activeItemIndex = this.activeItem().index;
    const selected = this.items()[activeItemIndex];
    if (selected) {
      this.itemSelected.emit(selected);
    }
  };

  scrollActiveItemIntoView = () => {
    const container = this.dropdownContainer()?.nativeElement;
    if (!container) return;

    const activeItem = this.activeItem();
    if (!activeItem.index) return;
    container.scrollTop = activeItem.index * this.itemHeight();
  };
}
