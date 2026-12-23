import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngrx/store';
import { rechercheReducer } from '../../NgRx-Store/recherche.reducer';
import { selectVille } from '../../NgRx-Store/recherche.selectors';
import { RechercheVilles } from './rechercheVilles';

const saintes = {
  place_id: 1,
  lat: '45.7466',
  lon: '-0.6335',
  display_name: 'Saintes, Charente-Maritime, Nouvelle-Aquitaine, France métropolitaine, 17100, France',
  name: 'Saintes',
  address: { postcode: '17100', country: 'France' },
};

describe('RechercheVilles', () => {
  let component: RechercheVilles;
  let fixture: ComponentFixture<RechercheVilles>;

  beforeEach(async () => {
    // La géolocalisation n'existe pas dans l'environnement de test
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition: () => {} },
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [RechercheVilles],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ recherche: rechercheReducer }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RechercheVilles);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('crée le formulaire de recherche', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('#recherche-villes')).toBeTruthy();
  });

  it('refuse une recherche vide', async () => {
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Veuillez saisir une ville');
  });

  it('déplace la carte et garde un nom court quand on choisit une ville proposée', () => {
    let position: { latitude: number; longitude: number } | undefined;
    let ville: string | null = null;
    component.villeRecherchee.subscribe((p) => (position = p));
    TestBed.inject(Store).select(selectVille).subscribe((v) => (ville = v));

    component.selectionnerVille(saintes);

    expect(position).toEqual({ latitude: 45.7466, longitude: -0.6335 });
    expect(ville).toBe('Saintes, 17100, France');
    expect(component._getVilleSelectionnee.value).toBe('Saintes, 17100, France');
  });
});
