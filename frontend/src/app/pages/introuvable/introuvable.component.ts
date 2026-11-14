import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-introuvable',
  imports: [RouterLink],
  template: `
    <main class="page">
      <span class="code">404</span>
      <div class="etiquette">
        <span class="prix">0,0 DT</span>
        <s>Page introuvable</s>
      </div>
      <h1>Cette page est partie plus vite qu'un panier de makroudh</h1>
      <p>L'adresse est peut-être mal écrite, ou la page n'existe plus. Les paniers de ce soir, eux, sont toujours là.</p>
      <div class="boutons">
        <a routerLink="/paniers" class="btn-plein">Voir les paniers</a>
        <a routerLink="/" class="btn-contour">Retour à l'accueil</a>
      </div>
    </main>
  `,
  styles: `
    .page {
      max-width: 720px;
      margin: 0 auto;
      padding: 72px 20px 88px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 18px;
    }

    .code {
      font: 900 120px Besley, Georgia, serif;
      line-height: 0.9;
      color: var(--kraft);
      -webkit-text-stroke: 2px var(--encre);
    }

    /* Étiquette de prix kraft, comme sur les paniers */
    .etiquette {
      display: flex;
      flex-direction: column;
      padding: 10px 18px 10px 30px;
      background: var(--kraft);
      transform: rotate(-4deg);
      box-shadow: 0 2px 3px rgba(42, 38, 32, 0.3);
      clip-path: polygon(16px 0, 100% 0, 100% 100%, 16px 100%, 0 50%);
    }

    .prix {
      font: 700 30px Kalam, cursive;
      line-height: 1;
    }

    .etiquette s {
      font-size: 14px;
      color: #8F4C17;
    }

    h1 {
      margin: 8px 0 0;
      font-size: 40px;
      font-weight: 900;
      line-height: 1.1;
    }

    p {
      margin: 0;
      max-width: 520px;
      font-size: 17px;
      line-height: 1.55;
      color: #3F3A32;
    }

    .boutons {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-top: 8px;
    }

    .btn-plein,
    .btn-contour {
      display: inline-flex;
      align-items: center;
      min-height: 48px;
      padding: 0 20px;
      border-radius: 6px;
      font-weight: 700;
      text-decoration: none;
    }

    .btn-plein {
      background: var(--olivier);
      color: var(--chaux);
    }

    .btn-plein:hover {
      background: var(--olivier-fonce);
    }

    .btn-contour {
      border: 1.5px solid var(--encre);
      color: var(--encre);
    }

    @media (max-width: 767px) {
      .code {
        font-size: 88px;
      }

      h1 {
        font-size: 28px;
      }
    }
  `
})
export class IntrouvableComponent {}
