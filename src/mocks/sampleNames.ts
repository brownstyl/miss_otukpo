export interface SamplePerson {
  name: string;
  age: number;
  location: string;
  gradient: string;
  votes: number;
}

export const sampleFinalists: SamplePerson[] = [
  { name: "Ada Sample", age: 24, location: "Otukpo (sample)", gradient: "jade-gold", votes: 142 },
  { name: "Blessing Demo", age: 22, location: "Otukpo (sample)", gradient: "forest-sand", votes: 118 },
  { name: "Chioma Placeholder", age: 26, location: "Ugboju (sample)", gradient: "emerald-ivory", votes: 96 },
  { name: "Damilola Example", age: 23, location: "Otukpo (sample)", gradient: "gold-forest", votes: 88 },
  { name: "Ebere Sample", age: 21, location: "Adoka (sample)", gradient: "jade-ivory", votes: 74 },
  { name: "Fatima Demo", age: 25, location: "Otukpo (sample)", gradient: "sand-gold", votes: 61 },
  { name: "Grace Example", age: 27, location: "Ojantele (sample)", gradient: "emerald-gold", votes: 47 },
  { name: "Halima Sample", age: 20, location: "Otukpo (sample)", gradient: "forest-ivory", votes: 33 },
  { name: "Ifeoma Demo", age: 22, location: "Ugboju (sample)", gradient: "gold-jade", votes: 12 },
  { name: "Joy Example", age: 19, location: "Otukpo (sample)", gradient: "ivory-forest", votes: 5 },
];

export const sampleNotSelected: SamplePerson[] = [
  { name: "Kemi Sample", age: 23, location: "Otukpo (sample)", gradient: "jade-sand", votes: 0 },
  { name: "Lami Demo", age: 21, location: "Ugboju (sample)", gradient: "forest-gold", votes: 0 },
  { name: "Mercy Example", age: 25, location: "Adoka (sample)", gradient: "ivory-jade", votes: 0 },
  { name: "Nneka Sample", age: 20, location: "Otukpo (sample)", gradient: "sand-forest", votes: 0 },
];

/** Fictional winners for the archived editions; never current-edition contestants. */
export const sampleHistoricalWinners: SamplePerson[] = [
  { name: "Ngozi Sample", age: 25, location: "Otukpo (sample)", gradient: "gold-forest", votes: 214 },
  { name: "Amara Example", age: 24, location: "Otukpo (sample)", gradient: "emerald-gold", votes: 180 },
];
