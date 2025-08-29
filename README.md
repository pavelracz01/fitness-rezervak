# Fitness Rezervačný Systém - STAGE Environment

Moderný a responzívny rezervačný systém pre fitness lekcie s tmavým dizajnom a Material UI.
Staging environment pre rezervacetest.fitnessforjoy.eu

## Funkcie

- 📱 Plne responzívny dizajn pre mobily a desktop
- 🌙 Tmavý moderný dizajn s Material UI
- 📅 Prehľad fitness lekcií s detailmi
- ✅ Jednoduchá rezervácia (meno, priezvisko, email)
- 🎉 Potvrdzovacia stránka s efektom
- 💾 JSON-based storage (jednoduché na správu)
- 🚀 Pripravené na nasadenie

## Technológie

- Next.js 14
- TypeScript
- Material UI (MUI)
- Emotion (CSS-in-JS)
- Day.js

## Inštalácia

```bash
npm install
```

## Spustenie

### Development server
```bash
npm run dev
```
Aplikácia bude dostupná na http://localhost:3000

### Production build
```bash
npm run build
npm start
```

## Nasadenie

### Vercel (odporúčané)

1. Push kód na GitHub
2. Import projekt na [Vercel](https://vercel.com)
3. Vercel automaticky rozpozná Next.js projekt
4. Deploy!

### VPS

1. Build aplikáciu:
```bash
npm run build
```

2. Použite PM2 pre production:
```bash
npm install -g pm2
pm2 start npm --name "fitness-rezervak" -- start
```

3. Nastavte reverse proxy (nginx):
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Štruktúra dát

### Classes (`data/classes.json`)
- Obsahuje zoznam fitness lekcií
- Každá lekcia má: meno, inštruktora, dátum, čas, kapacitu, atď.

### Reservations (`data/reservations.json`)
- Ukladá všetky rezervácie
- Automaticky sa aktualizuje pri nových rezerváciách

## Prispôsobenie

- **Farby a téma**: Upravte v `lib/theme.ts`
- **Lekcie**: Upravte `data/classes.json`
- **Texty**: Priamo v komponentoch (slovenčina predvolene)

## Poznámky

- Dáta sú uložené v JSON súboroch pre jednoduchosť
- Pre produkciu odporúčame migrovať na databázu (PostgreSQL, MongoDB)
- Email notifikácie nie sú implementované (možno pridať cez SendGrid/Resend)