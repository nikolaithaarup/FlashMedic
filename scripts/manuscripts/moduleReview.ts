// Read the visible values aloud, but leave the answer and feedback to the player.
// The catalogue supplies the title and any question after the body.
export const moduleReview: Record<string, string> = {
  "gas-handover": "Patient A er tørstig og trækker vejret dybt. Hør, hvordan du kan begynde en overlevering. Venøs pH er syv komma to to. Bikarbonat og base excess er lave. Det ligner en metabolisk acidose. Den lave pCO₂ kan passe med kompensation. Vi kender endnu ikke årsagen.",
  "gas-ph": "pH har ingen enhed. I prøve A er venøs pH syv komma to to. Det ligger under det viste interval for voksne, fra syv komma tre nul til syv komma fire tre. En lav pH kalder vi acidæmi og en høj pH alkalæmi. Selv en pH inden for intervallet kan skjule to forstyrrelser, der trækker i hver sin retning.",
  "gas-co2": "pCO₂ er kuldioxidens partialtryk. Når ventilationen i alveolerne stiger i forhold til kroppens produktion af kuldioxid, falder det arterielle partialtryk. Det trækker pH opad. Den venøse værdi her er fire komma nul kilopascal. Den er lav og forklarer derfor ikke den lave pH. Vi kan ikke aflæse den præcise arterielle værdi på en venøs prøve.",
  "gas-base": "Bikarbonat hjælper med at binde syre. I prøve A er bikarbonat lavt, tolv millimol per liter. På næste linje står der B E. Det betyder base excess. Her er standard base excess minus seksten millimol per liter. Det viser et underskud af base og peger på et metabolisk bidrag til den lave pH.",
  "gas-respiratory-alkalosis": "En alkalose er en proces, som trækker pH op. I prøve C er venøs pH syv komma fem nul. Kuldioxidens partialtryk er lavt, tre komma otte kilopascal. Base excess ligger i intervallet. Det passer med respiratorisk alkalose. Prøven alene fortæller os ikke, hvorfor patienten hyperventilerer.",
  "gas-mixed": "I prøve E er venøs pH syv komma et tre. Kuldioxidens partialtryk er otte komma et kilopascal. Bikarbonat er tyve millimol per liter og base excess minus ni millimol per liter.",
  "gas-electrolytes": "I plasmaprøve G er natrium lavt, 130 millimol per liter. Spørg til væskebalance, symptomer og tidligere værdier. Kalium er forhøjet, fem komma ni millimol per liter. Det kan påvirke hjerterytmen. Vurdér patienten og EKG. Spørg til nyresygdom og medicin, og kontrollér prøvens kvalitet.",
  "gas-early": "En anden patient har haft kulderystelser i to timer og virker nu sløv. Sløvhed er et faresignal. Vurdér straks patienten efter ABCDE.",
  "gas-ketones": "Patient A har type et-diabetes. Du har fundet et mønster med metabolisk acidose. Nu viser en separat plasmaprøve en glukoseværdi på 24 millimol per liter.",
  "gas-new-case": "Patient J har haft feber i to døgn og trækker vejret langsomt og overfladisk. Vurdér straks luftvejen og vejrtrækningen. Tilkald hjælp og støt ventilationen ved behov uden at vente på prøvesvar. Venøs pH er syv komma to et. Kuldioxidens partialtryk er ni komma tre kilopascal. Bikarbonat er 28 millimol per liter og base excess nul millimol per liter.",
  "gas-uncertainty": "Patient J har lav venøs pH og høj pCO₂. Den separate måling af CRP viser 82 milligram per liter. Laboratoriet angiver en referenceværdi under fem milligram per liter.",

  "syringe-start": "Se på skalaen fra én til halvanden milliliter. Der er fem lige store mellemrum. Hvert trin svarer altså til nul komma et milliliter. Aflæs den kant af stemplet, der er nærmest spidsen. Her står den to trin efter mærket ved én milliliter. En anden sprøjte kan have en anden skala.",
  "strength-check": "Hætteglasset indeholder i alt 45 milligram i tre milliliter.",
  "percentage-check": "Posen indeholder 250 milliliter opløsning. På etiketten står der to procent, angivet som masse per volumen.",
  "dose-start": "I øvelsen er dosis angivet i milligram per kilo. Gang med vægten i kilo for at finde den samlede dosis i milligram. Tjek, at styrken på etiketten også er angivet i milligram per milliliter. Hvis enhederne ikke passer sammen, skal du omregne først. Del så den samlede dosis med styrken for at finde volumen i milliliter.",
  "dilution-start": "Du har to milliliter og skal fortynde til ti milliliter i alt. Så er der plads til otte milliliter mere. Hvis du tilsatte ti milliliter, ville du ende på tolv. I øvelsen lægger vi de to væskers volumen sammen. Antallet af milligram er uændret, fordi den tilsatte væske ikke indeholder øvelsesstoffet. I praksis skal du kontrollere, hvilken væske der må bruges, og hvad slutvolumen bliver.",
  "infusion-check": "Angiv dit endelige svar med én decimal.",
  "drops-check": "Det nye sæt giver tyve dråber per milliliter. Afrund til nærmeste hele dråbe i minuttet.",
  "mixed-check": "I den fiktive ordination er dosis tre mikrogram per kilo. Patienten vejer 75 kilo. Styrken er nul komma et fem milligram per milliliter. Hele dosis skal løbe ind over 45 minutter.",
  "errors-start": "En kollega foreslår, at nul komma seks milligram svarer til 60 mikrogram. Kan det passe? Et halvt milligram er 500 mikrogram. Derfor må nul komma seks milligram være lidt mere end 500 mikrogram. Allerede her kan du se, at noget er galt.",
  "parkland-model": "I denne øvelse bruger vi en modificeret Parkland-formel. En fiktiv voksen vejer 80 kilo og har forbrændinger på 25 procent af kropsoverfladen. Vi tæller kun anden- og tredjegradsforbrændinger med. Tre milliliter gange 80 gange 25 giver et skøn på seks tusind milliliter for det første døgn efter skaden. I praksis følger man lokale instrukser og justerer væsken løbende efter blandt andet kredsløb og urinproduktion.",
  "parkland-check": "Brug samme regnemodel for en voksen på 60 kilo. Det forbrændte areal er 30 procent af kropsoverfladen. Der er gået tre timer siden skaden, og patienten har allerede fået 500 milliliter væske.",
};

// Phrase boundaries that reveal the calculation and its independent check.
// Fail the export on drift rather than moving cues to an arbitrary percentage.
export const calculationStarts: Record<string, [string, string]> = {
  "units-example": ["Når vi ganger", "Det svarer til en ottendedel"],
  "strength-example": ["For at finde", "Gang tilbage"],
  "percentage-example": ["Fordeler vi", "I 200 milliliter"],
  "dose-example": ["Hver milliliter", "Tjek den anden vej"],
  "syringe-example": ["Fire komma otte divideret", "Find først stregen"],
  "dilution-example": ["Du fortynder", "Volumen er fem gange"],
  "infusion-example": ["Del 150", "Tjek dit svar"],
  "time-example": ["Vi ganger med 60", "Efter den første time"],
  "drops-example": ["Vi deler med 60", "Det svarer til to"],
  "oxygen-example": ["Med et flow", "Tjek selv"],
  "mixed-example": ["Vi skal derfor", "Tjek igen"],
  "errors-example": ["Nul komma seks", "Det passer med"],
  "parkland-example": ["Det giver i gennemsnit", "Tjek regnestykket"],
};
