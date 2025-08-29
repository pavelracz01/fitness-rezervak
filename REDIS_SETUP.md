# Redis (KV) Setup pre Vercel

## 1. Vytvorenie Redis Store

1. Choď do **Vercel Dashboard**
2. Vyber svoj projekt `fitness-rezervak`
3. **Storage** → **Browse Storage**
4. **Create New** → **Upstash Redis** (KV Storage)
5. Názov: `fitness-redis` (alebo akýkoľvek)
6. **Create**

## 2. Automatické Environment Variables

Vercel automaticky pridá tieto premenné:
- `KV_URL`
- `KV_REST_API_URL` 
- `KV_REST_API_TOKEN`
- `KV_REST_API_READ_ONLY_TOKEN`

Tieto sa automaticky aplikujú na **obe prostredia** (stage aj main/prod).

## 3. Ako funguje izolácia dát

Naša implementácia používa prefix podľa vetvy:
- `main` vetva → prefix `prod:` 
- `stage` vetva → prefix `stage:`

Takže aj keď používame jeden Redis, dáta sú oddelené:
- `prod:class:1:count` - produkčné dáta
- `stage:class:1:count` - stage dáta

## 4. Admin Panel

Prístup: `/admin`

API kľúč nastav v **Settings → Environment Variables**:
```
ADMIN_API_KEY = tvoje_tajne_heslo
```

Nastav pre obe prostredia (Production aj Preview).

## 5. Admin API Endpoints

### Získať všetky rezervácie:
```bash
curl -H "x-api-key: tvoje_tajne_heslo" \
  https://tvoja-domena.vercel.app/api/admin/reservations
```

### Reset všetkých dát:
```bash
curl -X DELETE -H "x-api-key: tvoje_tajne_heslo" \
  https://tvoja-domena.vercel.app/api/admin/reservations
```

### Reset konkrétnej lekcie:
```bash
curl -X DELETE -H "x-api-key: tvoje_tajne_heslo" \
  https://tvoja-domena.vercel.app/api/admin/reservations?classId=1
```

## 6. Testovanie

1. **STAGE** - vytvor rezerváciu na `rezervacetest.fitnessforjoy.eu`
2. **PROD** - vytvor rezerváciu na `rezervace.fitnessforjoy.eu`
3. Skontroluj že každé prostredie má svoje vlastné dáta

## 7. Monitoring

V Vercel Dashboard → Storage → tvoj Redis:
- Vidíš počet kľúčov
- Využitie pamäte (max 30MB free)
- Request metrics

## Poznámky

- **Free tier**: 30MB storage, 10k commands/day
- **Fallback**: Ak Redis nie je dostupný, použije sa in-memory storage
- **Reset**: Admin panel alebo API endpoint