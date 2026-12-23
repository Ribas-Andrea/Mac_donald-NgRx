import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Nominatim } from './nominatim';

describe('Nominatim', () => {
  let service: Nominatim;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Nominatim);
    http = TestBed.inject(HttpTestingController);
  });

  it('recherche une ville en français', () => {
    let resultat: unknown[] = [];
    service.rechercherVille('Saintes').subscribe((r) => (resultat = r));
    const requete = http.expectOne((r) => r.url.includes('q=Saintes'));
    expect(requete.request.headers.get('Accept-Language')).toBe('fr');
    requete.flush([{ name: 'Saintes' }]);
    expect(resultat.length).toBe(1);
  });
});
