/* Member service barrel: stable domain API composed from one-endpoint modules. */
import { memberApplicationEndpoint } from "./members/member-application-endpoint";
import { memberDetailEndpoint } from "./members/member-detail-endpoint";
import { memberListEndpoint } from "./members/member-list-endpoint";
import { memberStatusEndpoint } from "./members/member-status-endpoint";
import { subaccountCreateEndpoint } from "./members/subaccount-create-endpoint";
export const memberService = { get: memberDetailEndpoint, list: memberListEndpoint, createApplication: memberApplicationEndpoint, changeStatus: memberStatusEndpoint, createSubAccount: subaccountCreateEndpoint };
