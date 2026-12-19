import httpRequest from "@/services/httpRequest";
import type {
  CreateCustomerAddressPayload,
  CreateCustomerAddressResponse,
  CustomerAddressListResponse,
  UpdateCustomerAddressPayload,
  UpdateCustomerAddressResponse,
} from "@/types/CustomerAddress";

export const listMyAddressesAPI = () =>
  httpRequest<CustomerAddressListResponse>({
    method: "GET",
    url: "/ecommerce/addresses",
  });

export const listCustomerAddressesAPI = (partyId: string) =>
  httpRequest<CustomerAddressListResponse>({
    method: "GET",
    url: `/ecommerce/addresses/party/${partyId}`,
  });

export const createCustomerAddressAPI = (
  partyId: string,
  payload: CreateCustomerAddressPayload,
) =>
  httpRequest<CreateCustomerAddressResponse>({
    method: "POST",
    url: `/ecommerce/addresses/party/${partyId}`,
    data: payload,
  });

export const updateCustomerAddressAPI = (
  partyId: string,
  addressId: string,
  payload: UpdateCustomerAddressPayload,
) =>
  httpRequest<UpdateCustomerAddressResponse>({
    method: "PATCH",
    url: `/ecommerce/addresses/party/${partyId}/${addressId}`,
    data: payload,
  });
