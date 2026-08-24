/* User application feature contract: Laravel application-form values and initial state. */
export type ApplicationValues = Record<string, string>;
export const initialApplicationValues: ApplicationValues = { name: "", display_name: "", email_company: "", email: "", password: "", phone: "", fax: "", address_one: "", address_two: "", city: "", state: "", postal_code: "", country_id: "", currency: "USD", status: "pending", balance: "", first_name_administrator: "", middle_name_administrator: "", last_name_administrator: "", mobile_administrator: "", phone_administrator: "" };
