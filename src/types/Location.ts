export type CountryOption = {
  id: string;
  name: string;
};

export type StateOption = {
  id: string;
  name: string;
  country_id?: string | null;
};

export type CityOption = {
  id: string;
  name: string;
  state_id: string;
  state_name: string | null;
};
