"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { NetworkSelect } from "@/features/networks/network-select";
import { useCountryOptions } from "@/features/countries/country.hooks";
import { Button } from "@/shared/ui/button";
import { Field, Input, Select } from "@/shared/ui/field";
import { FormError } from "@/shared/ui/form-error";
import { Modal } from "@/shared/ui/modal";
import { updateMemberDto, type UpdateMemberInput } from "./member.dto";
import { useUpdateMember } from "./member.hooks";
import type { Member } from "./member.model";

type TextField = Exclude<
  keyof UpdateMemberInput,
  "logo" | "country_id" | "network_id"
>;

const companyFields: [TextField, string, string?][] = [
  ["name", "Company name"],
  ["display_name", "Display name"],
  ["email_company", "Company email", "email"],
  ["phone", "Company phone", "tel"],
  ["fax", "Fax"],
  ["address_one", "Address"],
  ["address_two", "Address line 2"],
  ["city", "City"],
  ["state", "State"],
  ["postal_code", "Postal code"],
];
const adminFields: [TextField, string, string?][] = [
  ["first_name_administrator", "First name"],
  ["middle_name_administrator", "Middle name"],
  ["last_name_administrator", "Last name"],
  ["email", "Login email", "email"],
  ["mobile_administrator", "Mobile", "tel"],
  ["phone_administrator", "Phone", "tel"],
];

export default function EditMemberModal({
  member,
  onClose,
}: {
  member: Pick<Member, "id" | "form">;
  onClose: () => void;
}) {
  const update = useUpdateMember(member.id);
  const countries = useCountryOptions();
  const form = useForm<UpdateMemberInput>({
    resolver: zodResolver(updateMemberDto),
    defaultValues: member.form,
  });
  const { register, control, handleSubmit, formState } = form;
  const { errors, isDirty } = formState;
  const close = () => {
    update.reset();
    onClose();
  };

  const renderField = ([name, label, type]: [TextField, string, string?]) => (
    <Field key={name} label={label} error={errors[name]?.message}>
      <Input type={type} autoComplete="off" {...register(name)} />
    </Field>
  );

  return (
    <Modal title="Edit member" busy={update.isPending} onClose={close}>
      <form
        noValidate
        className="space-y-6"
        onSubmit={handleSubmit(input =>
          update.mutate(input, { onSuccess: close })
        )}
      >
        <fieldset className="space-y-4">
          <legend className="mb-3 font-bold">Company</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            {companyFields.map(renderField)}
            <Field
              label="Country"
              error={countries.isError ? "Countries could not load" : undefined}
            >
              <Select {...register("country_id")}>
                <option value="">
                  {countries.isPending ? "Loading…" : "Select country"}
                </option>
                {countries.data?.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Network">
              <NetworkSelect
                emptyLabel="No network"
                {...register("network_id")}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-3 font-bold">Administrator</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            {adminFields.map(renderField)}
          </div>
        </fieldset>

        <Controller
          control={control}
          name="logo"
          render={({ field: { onChange, onBlur, name, ref } }) => (
            <Field
              label="New company logo (optional)"
              error={errors.logo?.message}
            >
              <Input
                type="file"
                accept="image/*"
                name={name}
                ref={ref}
                onBlur={onBlur}
                onChange={event => onChange(event.target.files?.[0])}
              />
            </Field>
          )}
        />

        <FormError error={update.error} form={form} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={update.isPending} disabled={!isDirty}>
            Save changes
          </Button>
          <Button variant="outline" disabled={update.isPending} onClick={close}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
