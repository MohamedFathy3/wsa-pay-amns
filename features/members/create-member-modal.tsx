"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { NetworkSelect } from "@/features/networks/network-select";
import { useNetworkOptions } from "@/features/networks/network.hooks";
import { useCountryOptions } from "@/features/countries/country.hooks";
import { appConfig } from "@/shared/config/app.config";
import { Button } from "@/shared/ui/button";
import { DetailList } from "@/shared/ui/detail-list";
import { Field, Input, Select } from "@/shared/ui/field";
import { FormError } from "@/shared/ui/form-error";
import { Modal } from "@/shared/ui/modal";
import {
  createMemberDto,
  type CreateMember,
  type CreateMemberInput,
} from "./member.dto";
import { useCreateMember } from "./member.hooks";

type TextField = Exclude<
  keyof CreateMemberInput,
  "logo" | "status" | "country_id" | "network_id"
>;

const mainFields: [TextField, string, string?][] = [
  ["name", "Company name"],
  ["email_company", "Company email", "email"],
  ["first_name_administrator", "Administrator first name"],
  ["last_name_administrator", "Administrator last name"],
  ["email", "Administrator email", "email"],
  ["password", "Password (at least 6 characters)", "password"],
  ["city", "City"],
  ["address_one", "Address"],
];
const extraFields: [TextField, string, string?][] = [
  ["display_name", "Display name"],
  ["middle_name_administrator", "Administrator middle name"],
  ["mobile_administrator", "Administrator mobile", "tel"],
  ["phone_administrator", "Administrator phone", "tel"],
  ["phone", "Company phone", "tel"],
  ["fax", "Fax"],
  ["address_two", "Address line 2"],
  ["state", "State"],
  ["postal_code", "Postal code"],
];

export default function CreateMemberModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [review, setReview] = useState<{
    input: CreateMemberInput;
    member: CreateMember;
  } | null>(null);
  const create = useCreateMember();
  const countries = useCountryOptions();
  const networks = useNetworkOptions();
  const form = useForm<CreateMemberInput, unknown, CreateMember>({
    resolver: zodResolver(createMemberDto),
    defaultValues: {
      ...(Object.fromEntries(
        [...mainFields, ...extraFields].map(([name]) => [name, ""])
      ) as Record<TextField, string>),
      country_id: "",
      network_id: "",
      status: "pending",
    },
  });
  const { register, control, handleSubmit, getValues, formState } = form;
  const { errors } = formState;

  const renderField = ([name, label, type]: [TextField, string, string?]) => (
    <Field key={name} label={label} error={errors[name]?.message}>
      <Input
        type={type}
        autoComplete={type === "password" ? "new-password" : "off"}
        {...register(name)}
      />
    </Field>
  );

  const country = countries.data?.find(
    item => item.id === review?.member.country_id
  );

  return (
    <Modal
      title="Create member company"
      busy={create.isPending}
      onClose={onClose}
    >
      <form
        noValidate
        hidden={Boolean(review)}
        className="space-y-5"
        onSubmit={handleSubmit(member => {
          create.reset();
          setReview({ input: getValues(), member });
        })}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {mainFields.map(renderField)}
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
          <Field label="Initial status">
            <Select {...register("status")}>
              {appConfig.memberStatuses.map(status => (
                <option key={status}>{status}</option>
              ))}
            </Select>
          </Field>
        </div>
        <details
          className="border-line rounded-md border p-4"
          open={extraFields.some(([name]) => errors[name]) || undefined}
        >
          <summary className="font-semibold">More details (optional)</summary>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {extraFields.map(renderField)}
          </div>
        </details>
        <Controller
          control={control}
          name="logo"
          render={({ field: { onChange, onBlur, name, ref } }) => (
            <Field label="Company logo (optional)" error={errors.logo?.message}>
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
        <FormError error={create.error} form={form} />
        <Button type="submit">Review member</Button>
      </form>

      {review && (
        <div className="space-y-5">
          <DetailList
            items={[
              ["Company", review.member.name],
              ["Company email", review.member.email_company],
              [
                "Administrator",
                `${review.member.first_name_administrator} ${review.member.last_name_administrator}`.trim(),
              ],
              ["Administrator email", review.member.email],
              ["Country", country?.name],
              [
                "Network",
                networks.data?.find(
                  item => item.id === review.member.network_id
                )?.name,
              ],
              ["Initial status", review.member.status],
              ["Logo", review.member.logo?.name],
            ]}
          />
          <FormError
            error={create.error}
            form={form}
            onFieldErrors={() => setReview(null)}
          />
          <div className="flex gap-3">
            <Button
              loading={create.isPending}
              onClick={() =>
                create.mutate(review.input, { onSuccess: onClose })
              }
            >
              Create member
            </Button>
            <Button
              variant="outline"
              disabled={create.isPending}
              onClick={() => setReview(null)}
            >
              Back
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
