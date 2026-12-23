import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngrx/store';
import { selectionnerRestaurant, selectionnerVille } from '../../NgRx-Store/recherche.action';
import { rechercheReducer } from '../../NgRx-Store/recherche.reducer';
import { RechercheRestaurants } from './rechercheRestaurants';

describe('RechercheRestaurants', () => {
  let component: RechercheRestaurants;
  let fixture: ComponentFixture<RechercheRestaurants>;
  let store: Store;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RechercheRestaurants],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ recherche: rechercheReducer }),
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(RechercheRestaurants);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('indique qu\'aucun restaurant n\'est sélectionné au départ', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Aucun restaurant sélectionné');
  });

  it('cherche les restaurants quand une ville est choisie', () => {
    store.dispatch(selectionnerVille({ villeSelectionne: 'Saintes, 17100, France' }));
    const requete = http.expectOne((r) => r.url.includes('Saintes, 17100, France'));
    expect(requete.request.method).toBe('GET');
    requete.flush([]);
  });

  it('affiche le restaurant choisi', async () => {
    store.dispatch(selectionnerRestaurant({ restaurantSelectionne: 'Restaurant de test' }));
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Restaurant de test');
  });
});
