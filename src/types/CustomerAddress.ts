export type CustomerAddress = {
  id: string;
  party_id: string;
  full_name: string | null;
  mobile: string | null;
  house_no: string | null;
  office_name: string | null;
  landmark: string | null;
  address_line_1: string | null;
  address_line_2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pincode: string | null;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
};

export type CustomerAddressListResponse = {
  party_id: string;
  addresses: CustomerAddress[];
};

export type CreateCustomerAddressPayload = {
  full_name: string;
  mobile: string;
  house_no?: string;
  office_name?: string;
  landmark?: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  country?: string;
  pincode: string;
  is_default?: boolean;
};

export type CreateCustomerAddressResponse = {
  address: CustomerAddress;
};

export type UpdateCustomerAddressPayload = CreateCustomerAddressPayload;

export type UpdateCustomerAddressResponse = {
  address: CustomerAddress;
};
