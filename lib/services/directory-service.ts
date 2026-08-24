/* Directory service barrel: country endpoint operations. */
import { countryActiveEndpoint } from "./countries/country-active-endpoint";
import { countryListEndpoint } from "./countries/country-list-endpoint";
export const countryService = { list: countryListEndpoint, setActive: countryActiveEndpoint };
