import { CrudService } from "@/shared/api/base-service";
import { httpClient } from "@/shared/api/http-client";
import { networkDto } from "./network.dto";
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

  /** Every network, for filters and forms. */
  async options() {
    const { rows } = await this.listAll(`${this.basePath}/index`, networkModel);
    return [...rows].sort((a, b) => a.name.localeCompare(b.name));
  }
}

export const networkService = new NetworkService(httpClient);
