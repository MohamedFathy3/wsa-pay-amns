import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import { pagedQuery } from "@/shared/providers/query-provider";
import { countryService } from "./country.service";

export const useCountries = (search: string, page: number) =>
  useQuery({
    queryKey: [...queryKeys.countries, "page", search, page],
    queryFn: () => countryService.page(search, page),
    ...pagedQuery,
  });

export const useCountryOptions = () =>
  useQuery({
    queryKey: [...queryKeys.countries, "options"],
    queryFn: () => countryService.options(),
    staleTime: Infinity,
  });

export const useCountryActive = () =>
  useApiMutation({
    mutationFn: (id: string) => countryService.toggleActive(id),
    success: "Country updated.",
    invalidate: [queryKeys.countries],
  });
