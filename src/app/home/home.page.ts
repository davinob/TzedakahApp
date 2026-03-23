import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonButton, AlertController
} from '@ionic/angular/standalone';
import { Storage } from '@ionic/storage-angular';
import { Browser } from '@capacitor/browser';

interface Country {
  name: string;
  moneySign: string;
  matbeot: number[];
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [CommonModule, FormsModule, IonContent, IonButton],
})
export class HomePage implements OnInit {
  chosenCountry: Country;
  amountSaved = 0;
  showMenu = false;

  countries: Country[] = [
    { name: 'us', moneySign: '$', matbeot: [0.01, 0.05, 0.1, 0.25, 1, 2, 5, 10, 20, 50, 100] },
    { name: 'eu', moneySign: '€', matbeot: [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500] },
    { name: 'israel', moneySign: '₪', matbeot: [0.1, 0.5, 1, 2, 5, 10, 20, 50, 100, 200] },
  ];

  constructor(
    private storage: Storage,
    private alertCtrl: AlertController,
  ) {
    this.chosenCountry = { name: 'israel', moneySign: '₪', matbeot: [0.1, 0.5, 1, 2, 5, 10, 20, 50, 100, 200] };
  }

  async ngOnInit() {
    await this.storage.create();
    await this.initFromStorage();
  }

  async initFromStorage() {
    const savedAmount = await this.storage.get('amountSaved');
    this.amountSaved = savedAmount ?? 0;

    const savedCountry = await this.storage.get('chosenCountry');
    if (savedCountry) {
      this.chosenCountry = savedCountry;
    }
  }

  chooseCountry(country: Country) {
    this.chosenCountry = country;
    this.showMenu = false;
    this.storage.set('chosenCountry', this.chosenCountry);
  }

  addAmount(amount: number) {
    this.amountSaved += amount;
    this.amountSaved = Math.round(this.amountSaved * 100) / 100;
    this.storage.set('amountSaved', this.amountSaved);
  }

  async refreshAmount() {
    if (await this.presentConfirm('Are you sure you want to reset the amount?')) {
      this.amountSaved = 0;
      this.storage.set('amountSaved', this.amountSaved);
    }
  }

  async openWithInAppBrowser(url: string) {
    await Browser.open({ url });
  }

  async presentConfirm(message: string): Promise<boolean> {
    return new Promise<boolean>(async (resolve) => {
      const alert = await this.alertCtrl.create({
        message,
        buttons: [
          { text: 'Cancel', role: 'cancel', handler: () => resolve(false) },
          { text: 'OK', handler: () => resolve(true) },
        ],
      });
      await alert.present();
    });
  }
}
