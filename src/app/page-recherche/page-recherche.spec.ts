import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideStore } from '@ngrx/store';
import { rechercheReducer } from '../NgRx-Store/recherche.reducer';
import { PageRecherche } from './page-recherche';

describe('PageRecherche', () => {
  let component: PageRecherche;
  let fixture: ComponentFixture<PageRecherche>;

  beforeEach(async () => {
    // La géolocalisation n'existe pas dans l'environnement de test
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition: () => {} },
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [PageRecherche],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ recherche: rechercheReducer }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PageRecherche);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('affiche la carte, la recherche et le bandeau du restaurant', () => {
    expect(component).toBeTruthy();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-carte')).toBeTruthy();
    expect(page.querySelector('app-rechercheVilles')).toBeTruthy();
    expect(page.querySelector('app-rechercheRestaurants')).toBeTruthy();
  });
});
