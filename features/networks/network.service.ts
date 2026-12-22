import { CrudService } from "@/shared/api/base-service";
import { toDto, toFormData, type Dto } from "@/shared/api/dto";
import { httpClient } from "@/shared/api/http-client";
import { parsePage } from "@/shared/api/list";
import { memberNetworkDto, networkDto, type NetworkInput } from "./network.dto";
import { networkModel, type Network } from "./network.model";

class NetworkService extends CrudService<
  Network,
  typeof networkDto,
  typeof networkDto
> {
  protected readonly basePath = "/api/network";
  protected readonly model = networkModel;
  protected readonly createDto = networkDto;
  protected readonly updateDto = networkDto;

  /** Always multipart, so a logo can travel with the other fields. */
  protected override encode(dto: Dto<Record<string, unknown>>): Dto {
    return toFormData(dto);
  }

  /** PHP reads files only from POST, so the update is a POST with _method. */
  override update(id: string, input: NetworkInput) {
    const form = toFormData(toDto(networkDto, input));
    form.set("_method", "PATCH");
    return this.http.request("POST", `${this.basePath}/${this.id(id)}`, form);
  }

  /** Active networks, for filters and forms. */
  async options() {
    const payload = await this.http.request("GET", "/api/fetch-networks");
    return parsePage(payload, networkModel).rows;
  }

  setMemberNetwork(memberId: string, networkId: string) {
    const dto = toDto(memberNetworkDto, { network_id: networkId });
    const path = `/api/members/${this.id(memberId)}/network`;
    return this.http.request("POST", path, dto);
  }
}

export const networkService = new NetworkService(httpClient);
