import type { z } from "zod";
import { CrudService } from "@/shared/api/base-service";
import { flag, rawRecord, text } from "@/shared/api/fields";
import { httpClient } from "@/shared/api/http-client";
import { bankAccountDto, updateBankAccountDto } from "./bank-account.dto";

const bankAccountModel = rawRecord.transform(row => ({
  id: text(row.id),
  account_name: text(row.accountName),
  account_type: text(row.accountType),
  account_number: text(row.accountNumber),
  bank_name: text(row.bankName),
  bank_country: text(row.bankCountry),
  beneficiary_bank: text(row.beneficiaryBank),
  beneficiary_bank_address: text(row.beneficiaryBankAddress),
  swift: text(row.swift),
  routing_number: text(row.routingNumber),
  beneficiary_name: text(row.beneficiaryName),
  beneficiary_address: text(row.beneficiaryAddress),
  beneficiary_account_number: text(row.beneficiaryAccountNumber),
  active: flag(row.active),
}));
export type BankAccount = z.output<typeof bankAccountModel>;

class BankAccountService extends CrudService<
  BankAccount,
  typeof bankAccountDto,
  typeof updateBankAccountDto
> {
  protected readonly basePath = "/api/setting";
  protected readonly model = bankAccountModel;
  protected readonly createDto = bankAccountDto;
  protected readonly updateDto = updateBankAccountDto;
}

export const bankAccountService = new BankAccountService(httpClient);
