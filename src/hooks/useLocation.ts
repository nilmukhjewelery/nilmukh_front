import { useQuery } from "@tanstack/react-query";
import {
  listCitiesAPI,
  listCountriesAPI,
  listStatesAPI,
} from "@/services/api/locationAPI";

export const locationKeys = {
  all: ["location"] as const,
  countries: () => [...locationKeys.all, "countries"] as const,
  states: (countryId: string) =>
    [...locationKeys.all, "states", countryId] as const,
  cities: (stateId: string) => [...locationKeys.all, "cities", stateId] as const,
};

export function useGetCountries() {
  return useQuery({
    queryKey: locationKeys.countries(),
    queryFn: listCountriesAPI,
  });
}

export function useGetStates(countryId?: string) {
  return useQuery({
    queryKey: locationKeys.states(countryId ?? ""),
    queryFn: () => listStatesAPI(countryId),
    enabled: !!countryId,
  });
}

export function useGetCities(stateId?: string) {
  return useQuery({
    queryKey: locationKeys.cities(stateId ?? ""),
    queryFn: () => listCitiesAPI(stateId!),
    enabled: !!stateId,
  });
}
