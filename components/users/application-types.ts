/* User application feature contract: Laravel application-form values; currency is intentionally not collected here. */
export type ApplicationValues = Record<string, string>;
export const initialApplicationValues: ApplicationValues = { name: "", display_name: "", email_company: "", email: "", password: "", phone: "", fax: "", address_one: "", address_two: "", city: "", state: "", postal_code: "", country_id: "", status: "pending", balance: "", first_name_administrator: "", middle_name_administrator: "", last_name_administrator: "", mobile_administrator: "", phone_administrator: "" };
