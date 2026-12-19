import httpRequest from "@/services/httpRequest";
import type { CityOption, CountryOption, StateOption } from "@/types/Location";

export const listCountriesAPI = () =>
  httpRequest<CountryOption[]>({
    method: "GET",
    url: "/ecommerce/location/countries",
  });

export const listStatesAPI = (countryId?: string) =>
  httpRequest<StateOption[]>({
    method: "GET",
    url: "/ecommerce/location/states",
    params: countryId ? { country_id: countryId } : undefined,
  });

export const listCitiesAPI = (stateId: string) =>
  httpRequest<CityOption[]>({
    method: "GET",
    url: "/ecommerce/location/cities",
    params: { state_id: stateId },
  });
