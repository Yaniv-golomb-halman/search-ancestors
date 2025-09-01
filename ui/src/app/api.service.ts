import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FamilyMember {
  id: string;
  name: string;
  parents: string;
}

export interface SearchResult {
  familyMembers: FamilyMember[];
  amount: number;
}

export interface Ancestor {
  id: string;
  name: string;
  generation: number;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3001/items';

  searchItems = (query: string, offset: number, limit: number): Observable<SearchResult> => {
    return this.http.get<SearchResult>(`${this.apiUrl}/search`, {
      params: { search: query, offset, limit },
    });
  };

  getAncestors = (id: string): Observable<Ancestor[]> => {
    console.log(`API: Fetching ancestors for id "${id}"`);
    return this.http.get<Ancestor[]>(`${this.apiUrl}/${id}/ancestors`);
  };
}
