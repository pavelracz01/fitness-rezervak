# Kompletný návod na nasadenie - Fitness Rezervačný Systém

## 📋 Prehľad
Tento návod vás prevedie nasadením rezervačného systému na Vercel s vlastnou doménou z Wedos.

**Finálne URL:**
- Produkcia: `https://rezervace.fitnessforjoy.eu`
- Test prosteredie: `https://rezervacetest.fitnessforjoy.eu`

---

## Krok 1: Vytvorenie GitHub účtu a repozitára

### 1.1 Registrácia na GitHub
1. Choďte na [github.com](https://github.com)
2. Kliknite na **Sign up**
3. Vytvorte si účet (zadarmo)

### 1.2 Vytvorenie nového repozitára
1. Po prihlásení kliknite na **+** vpravo hore → **New repository**
2. Nastavenia:
   - Repository name: `fitness-rezervak`
   - Description: `Rezervačný systém pre Fitness For Joy`
   - **Private** (súkromný repozitár)
   - **NEKLIKAJTE** na "Add README" ani iné súbory
3. Kliknite **Create repository**

### 1.3 Nahratie kódu na GitHub
V termináli v priečinku projektu (`fitness-rezervak`) vykonajte:

```bash
# Inicializácia git repozitára
git init

# Pridanie všetkých súborov
git add .

# Vytvorenie prvého commitu
git commit -m "Initial commit - Fitness rezervačný systém"

# Pridanie GitHub repozitára ako remote
git remote add origin https://github.com/VASE_MENO/fitness-rezervak.git

# Nahratie na GitHub
git push -u origin main
```

**Poznámka:** Ak to hodí chybu ohľadom `main` vs `master`, použite:
```bash
git branch -M main
git push -u origin main
```

---

## Krok 2: Nastavenie Vercel

### 2.1 Registrácia na Vercel
1. Choďte na [vercel.com](https://vercel.com)
2. Kliknite **Sign Up**
3. **Odporúčané:** Prihlásťe sa cez GitHub (Continue with GitHub)

### 2.2 Import projektu
1. Po prihlásení kliknite **Add New...** → **Project**
2. V sekcii **Import Git Repository** nájdite váš `fitness-rezervak` repozitár
3. Kliknite **Import**

### 2.3 Konfigurácia projektu
Na stránke konfigurácie:

1. **Project Name:** `fitness-rezervak-prod` (pre produkciu)
2. **Framework Preset:** Next.js (malo by sa auto-detekovať)
3. **Root Directory:** ponechajte prázdne
4. **Build and Output Settings:** ponechajte defaultné
5. **Environment Variables:** zatiaľ žiadne

Kliknite **Deploy**

### 2.4 Čakajte na dokončenie
- Deployment trvá 1-3 minúty
- Po dokončení dostanete URL typu: `fitness-rezervak-prod.vercel.app`

---

## Krok 3: Vytvorenie test prostredia

### 3.1 Vytvorenie test vetvy v Git
V termináli:

```bash
# Vytvorenie novej vetvy pre test
git checkout -b test

# Push test vetvy na GitHub
git push origin test

# Vráťte sa na main vetvu
git checkout main
```

### 3.2 Nový Vercel projekt pre test
1. V Vercel dashboard kliknite **Add New...** → **Project**
2. Znovu importujte ten istý GitHub repozitár
3. **DÔLEŽITÉ - Konfigurácia:**
   - **Project Name:** `fitness-rezervak-test`
   - **Framework Preset:** Next.js
   - Kliknite na **Show advanced** (pod Environment Variables)
   - V sekcii **Build & Development Settings** nájdete:
     - **Production Branch:** zmeňte z `main` na `test`
   - Alternatíva: Nechajte main a po deploy zmeníte v Settings → Git → Production Branch
4. Kliknite **Deploy**

Teraz máte 2 projekty:
- `fitness-rezervak-prod` - sleduje `main` vetvu
- `fitness-rezervak-test` - sleduje `test` vetvu

---

## Krok 4: Nastavenie domén na Wedos

### 4.1 Prihlásenie do Wedos admin
1. Prihláste sa na [client.wedos.com](https://client.wedos.com)
2. Choďte do sekcie **Domény** → `fitnessforjoy.eu`
3. Kliknite na **DNS záznamy**

### 4.2 Pridanie DNS záznamov

**DÔLEŽITÉ:** Používame CNAME záznamy, NIE nameservery! Ignorujte správu vo Vercel o nameserveroch.

Pridajte nasledujúce záznamy:

#### Pre produkciu (rezervace.fitnessforjoy.eu):
```
Typ: CNAME
Názov: rezervace
Hodnota: cname.vercel-dns.com
TTL: 3600
```

#### Pre stage/test (rezervacetest.fitnessforjoy.eu):
```
Typ: CNAME
Názov: rezervacetest
Hodnota: cname.vercel-dns.com
TTL: 3600
```

**Uložte zmeny!**

**Poznámka:** Ak Vercel zobrazuje správu o nameserveroch, ignorujte ju. Pre subdomény stačia CNAME záznamy.

---

## Krok 5: Pripojenie domén vo Vercel

### 5.1 Produkčná doména

1. V Vercel dashboard choďte na projekt `fitness-rezervak-prod`
2. Kliknite na **Settings** → **Domains**
3. Do poľa zadajte: `rezervace.fitnessforjoy.eu`
4. Kliknite **Add**
5. Vercel overí DNS záznamy (môže trvať až 48h, zvyčajne 10-30 min)

### 5.2 Testovacia doména

1. Choďte na projekt `fitness-rezervak-test`
2. **Settings** → **Domains**
3. Pridajte: `rezervacetest.fitnessforjoy.eu`
4. Kliknite **Add**

---

## Krok 6: SSL certifikáty

**Dobré správy:** Vercel automaticky vygeneruje a nastaví SSL certifikáty (Let's Encrypt) pre obe domény. Nemusíte nič robiť!

---

## Krok 7: Testovanie

Po propagácii DNS (10-30 minút):

1. **Test produkcie:**
   - Otvorte: `https://rezervace.fitnessforjoy.eu`
   - Mala by sa zobraziť aplikácia

2. **Test test prostredia:**
   - Otvorte: `https://rezervacetest.fitnessforjoy.eu`
   - Mala by sa zobraziť rovnaká aplikácia

---

## 📝 Workflow pre budúce zmeny

### Pre TEST prostredie:
```bash
# Prepnite na test vetvu
git checkout test

# Urobte zmeny v kóde
# ...

# Commit a push
git add .
git commit -m "Popis zmeny"
git push origin test

# Automaticky sa nasadí na rezervacetest.fitnessforjoy.eu
```

### Pre PRODUKCIU (po otestovaní):
```bash
# Prepnite na main vetvu
git checkout main

# Zlúčte zmeny z test vetvy
git merge test

# Push na produkciu
git push origin main

# Automaticky sa nasadí na rezervace.fitnessforjoy.eu
```

---

## 🔧 Údržba dát

### Aktualizácia tried/lekcií:
1. Upravte súbor `data/classes.json`
2. Commit a push zmeny
3. Automaticky sa prejavia na webe

### Zálohovanie rezervácií:
Pravidelne si stiahnite súbor `data/reservations.json` pre zálohu

---

## ⚠️ Dôležité poznámky

1. **Prvé nasadenie:** DNS propagácia môže trvať až 48 hodín (zvyčajne 10-30 min)

2. **Limity Vercel (Free plan):**
   - 100GB bandwidth/mesiac
   - Unlimited deployments
   - Pre fitness rezervácie to určite stačí

3. **Bezpečnosť:**
   - GitHub repozitár ponechajte **Private**
   - Nikdy necommitujte citlivé údaje

4. **Monitoring:**
   - Vercel dashboard zobrazuje všetky deploymenty
   - Pri chybe dostanete email notifikáciu

---

## 🆘 Riešenie problémov

### DNS sa nepropagoval:
- Použite [dnschecker.org](https://dnschecker.org) na kontrolu
- Počkajte 24-48 hodín
- Skontrolujte správnosť CNAME záznamov

### Build zlyhá na Vercel:
- Skontrolujte logy v Vercel dashboard
- Najčastejšie: chýbajúce dependencies
- Riešenie: `npm install` lokálne a push `package-lock.json`

### 404 na doméne:
- Skontrolujte či je doména správne pridaná vo Vercel
- Overte DNS záznamy na Wedos

---

## 📞 Kontakty na podporu

- **Vercel Support:** [vercel.com/support](https://vercel.com/support)
- **Wedos Support:** [wedos.com/support](https://wedos.com/support)
- **GitHub Docs:** [docs.github.com](https://docs.github.com)

---

## ✅ Checklist

- [ ] GitHub účet vytvorený
- [ ] Repozitár vytvorený a kód nahratý
- [ ] Vercel účet vytvorený
- [ ] Produkčný projekt nasadený
- [ ] Test projekt nasadený
- [ ] DNS záznamy pridané na Wedos
- [ ] Domény pripojené vo Vercel
- [ ] Otestované obe URL
- [ ] Záloha `reservations.json`

---

**Hotovo! 🎉** Váš rezervačný systém je online!