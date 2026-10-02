export interface StationData {
  id_stacji: string;
  stacja: string;
  rzeka: string;
  wojewodztwo: string;
  lon: string | null;
  lat: string | null;
  stan_alarmowy: string | null;
  stan_ostrzegawczy: string | null;
  stan_wody: string | null;
  stan_wody_data_pomiaru: string | null;
  temperatura_wody: string | null;
  temperatura_wody_data_pomiaru: string | null;
  przeplyw: string | null;
  przeplyw_data: string | null;
  zjawisko_lodowe: string;
  zjawisko_lodowe_data_pomiaru: string;
  zjawisko_zarastania: string;
  zjawisko_zarastania_data_pomiaru: string;
}

export interface FloodsData {
  /** 1 – warning level exceeded, 2 – alarm level exceeded */
  warningLevel: 1 | 2;
  station: string;
  river: string;
  waterLevel: number;
  warningThreshold: number;
  alarmThreshold: number;
  measuredAt: string;
}
