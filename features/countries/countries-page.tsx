"use client";

import { useState } from "react";
import { useDebounced } from "@/shared/lib/use-debounced";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, TwoLines } from "@/shared/ui/data-table";
import { Field, Input } from "@/shared/ui/field";
import { PageHeader } from "@/shared/ui/page-header";
import { CountryFlag } from "./country-flag";
import { Pagination } from "@/shared/ui/pagination";
import { useCountries, useCountryActive } from "./country.hooks";

export function CountriesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const countries = useCountries(useDebounced(search.trim()), page);
  const setActive = useCountryActive();
  return (
    <>
      <PageHeader
        title="Countries"
        description="Countries available when creating a member."
      />
      <Card>
        <div className="mb-[18px]">
          <Field label="Search countries">
            <Input
              type="search"
              value={search}
              onChange={event => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </Field>
        </div>
        <DataTable
          rows={countries.data?.rows}
          query={countries}
          rowKey={row => row.id}
          empty="No countries found"
          columns={[
            {
              header: "Country",
              cell: row => (
                <span className="flex items-center gap-3">
                  <CountryFlag
                    flag={row.flag}
                    code={row.code}
                    name={row.name}
                  />
                  <TwoLines top={row.name} bottom={row.code} />
                </span>
              ),
            },
            {
              header: "Status",
              cell: row => (
                <Badge tone={row.active ? "success" : "neutral"}>
                  {row.active ? "Active" : "Inactive"}
                </Badge>
              ),
            },
            {
              header: "Action",
              cell: row => (
                <Button
                  variant="ghost"
                  small
                  disabled={setActive.isPending}
                  loading={
                    setActive.isPending && setActive.variables === row.id
                  }
                  onClick={() => setActive.mutate(row.id)}
                >
                  {row.active ? "Deactivate" : "Activate"}
                </Button>
              ),
            },
          ]}
        />
        {countries.data && (
          <Pagination
            page={page}
            lastPage={countries.data.lastPage}
            total={countries.data.total}
            onChange={setPage}
          />
        )}
      </Card>
    </>
  );
}
