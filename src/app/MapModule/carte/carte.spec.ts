import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngrx/store';
import { chargerRestaurants } from '../../NgRx-Store/recherche.action';
import { rechercheReducer } from '../../NgRx-Store/recherche.reducer';
import { Carte } from './carte';

const restaurant = {
  place_id: 1,
  lat: '45.75',
  lon: '-0.61',
  display_name: 'Restaurant de test, Saintes',
  name: 'Restaurant de test',
  address: { road: 'Rue de test', city: 'Saintes', postcode: '17100' },
};

describe('Carte', () => {
  let component: Carte;
  let fixture: ComponentFixture<Carte>;
  let store: Store;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Carte],
      providers: [provideStore({ recherche: rechercheReducer })],
    }).compileComponents();

    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(Carte);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('crée la carte', () => {
    expect(component).toBeTruthy();
  });

  it('affiche le crédit OpenStreetMap', () => {
    const credit = fixture.nativeElement.querySelector('.leaflet-control-attribution');
    expect(credit?.textContent).toContain('OpenStreetMap');
  });

  it('précise que le projet est sans lien avec la marque', () => {
    const credit = fixture.nativeElement.querySelector('.leaflet-control-attribution');
    expect(credit?.textContent).toContain('sans lien avec McDonald’s');
  });

  it('affiche un marqueur par restaurant trouvé', async () => {
    store.dispatch(chargerRestaurants({ restaurants: [restaurant, { ...restaurant, place_id: 2, lon: '-0.62' }] }));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('.leaflet-marker-icon').length).toBe(2);
  });
});
