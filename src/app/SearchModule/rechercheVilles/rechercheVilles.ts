import { AsyncPipe } from '@angular/common';
import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { debounceTime, of, switchMap } from 'rxjs';
import { ResultatNominatim } from '../../models/resultat-nominatim';
import { chargerVilles, selectionnerVille } from '../../NgRx-Store/recherche.action';
import { afficheVilles } from '../../NgRx-Store/recherche.selectors';
import { Nominatim } from '../../services/nominatim';


interface RechercheVille {
  latitude: number;
  longitude: number;
}

// Validateur : refuse un champ vide ou rempli uniquement d'espaces
function nonVide(control: AbstractControl): ValidationErrors | null {
  return control.value?.trim() ? null : { vide: true };
}

@Component({
  imports: [ReactiveFormsModule, AsyncPipe ],
  selector: 'app-rechercheVilles',
  styleUrl: './rechercheVilles.css',
  templateUrl: './rechercheVilles.html',
})


export class RechercheVilles {

// Formulaire de recherche de la ville  :
  form = new FormGroup({
    villeSelectionnee: new FormControl('', {nonNullable: true, validators: [nonVide]}),
  });

  // Récupération du champ villeSelectionnee : 
  get _getVilleSelectionnee(){
    return this.form.controls.villeSelectionnee;
  };

  // Coordonnées de localisation à Saintes si localisation refusée : 
  latitude = signal(45.750000);
  longitude = signal(-0.633330);

  // Indique si le formulaire a été envoyé  :
  isSubmited = signal<boolean>(false);

  // Service Nominatim : 
  private nominatim = inject(Nominatim);

  // Service NgRx Store : 
  private store = inject(Store);

  villes = this.store.select(afficheVilles);

  // Envoie de la ville recherchée au composant parent : 
  @Output() villeRecherchee = new EventEmitter<RechercheVille>();


  constructor() {
    navigator.geolocation.getCurrentPosition((position) => {
      this.latitude.set(position.coords.latitude);
      this.longitude.set(position.coords.longitude);
    });

    this._getVilleSelectionnee.valueChanges
    .pipe(
      debounceTime(300),
      switchMap((valeur) => 
      valeur.length <2? of <ResultatNominatim[]>([]): this.nominatim.rechercherVille(valeur)
      )
    )
    .subscribe((resultat) => {
      this.store.dispatch(
        chargerVilles({ villes: resultat })
      );
    });
  }


  chercherVilles() {
    this.isSubmited.set(true);
    if (this._getVilleSelectionnee.invalid){
      console.warn("Veuillez saisir une ville avant de lancer la recherche");
      return;
    }

    this.nominatim
    .rechercherVille(this._getVilleSelectionnee.value)
    .subscribe(
      (resultat: ResultatNominatim[]) => {
          if (resultat.length === 0) {
            return;
          }
        this.latitude.set(Number(resultat[0].lat));
        this.longitude.set(Number(resultat[0].lon));
        this.villeRecherchee.emit({
          latitude: this.latitude(),
          longitude: this.longitude()
        });
        this.store.dispatch(
          chargerVilles({villes: resultat})
        )
        this.store.dispatch(
          selectionnerVille({
            villeSelectionne: this._getVilleSelectionnee.value
          })
        )

      })
  }

  selectionnerVille(ville: ResultatNominatim) {
    // Nom court (ville, code postal, pays) : avec l'adresse complète, aucun restaurant n'est trouvé
    const nomVille = this.libellePropositionsVilles(ville);
    this._getVilleSelectionnee.setValue(nomVille, { emitEvent: false });

    // Déplace la carte vers la ville choisie :
    this.latitude.set(Number(ville.lat));
    this.longitude.set(Number(ville.lon));
    this.villeRecherchee.emit({
      latitude: this.latitude(),
      longitude: this.longitude()
    });

    this.store.dispatch(
      selectionnerVille({
        villeSelectionne: nomVille
      })
    );
    this.store.dispatch(
      chargerVilles({ villes: [] })
    );
  }

    libellePropositionsVilles(ville: ResultatNominatim): string {
    const adresse = ville.address;
    const nom = ville.name || '';
    const codePostale = adresse.postcode ? ', ' + adresse.postcode: '';
    const pays = adresse.country ? ', ' + adresse.country: '';

    return nom + codePostale + pays;

  }
  
}