import { Component, computed, input } from '@angular/core';
import { Ancestor } from '../api.service';

@Component({
  selector: 'app-ancestor',
  standalone: true,
  template: `
    <div class="ancestor-container">
      <div class="title">Selected Item's Ancestors:</div>
      @if (sortedAncestors().length > 0) {
        <div class="ancestor-list">
          @for (ancestor of sortedAncestors(); track ancestor.id; let i = $index) {
            <span class="ancestor"> {{ ancestor.name }} ({{ ancestor.generation }}) </span>
            @if (i < sortedAncestors().length - 1) {
              <span>, </span>
            }
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .ancestor-container {
        margin-top: 1rem;
        padding: 0.75rem 1rem;
        border: 1px solid gray;
        border-radius: 6px;
        background-color: #fff;
      }
      .title {
        margin-bottom: 0.5rem;
        font-size: 1rem;
        font-weight: bold;
      }
      .ancestor-list {
        font-size: 1rem;
      }
      .ancestor {
        font-weight: 500;
      }
    `,
  ],
})
export class AncestorComponent {
  ancestors = input.required<Ancestor[]>();

  sortedAncestors = computed(() =>
    [...this.ancestors()].sort((a, b) => a.generation - b.generation),
  );
}
