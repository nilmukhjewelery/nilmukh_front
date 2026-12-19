export type Customer = {
  id: string;
  name: string;
  mobile: string;
  address: string;
  store_id: string;
  created_at?: string;
};

export type InfluencerLinkInfo = {
  attached?: boolean;
  already_linked?: boolean;
  influencer_id: string | null;
};

export type CheckMobileResponse = {
  is_registered: boolean;
};

export type LoginWithPasswordResponse = {
  token_type: "access";
  token: string;
  customer: Customer;
  influencer?: InfluencerLinkInfo;
};

export type CompleteRegistrationResponse = {
  token_type: "access";
  token: string;
  customer: Customer;
  influencer?: InfluencerLinkInfo;
};

export type QuickContinueResponse = {
  token_type: "access";
  token: string;
  is_new_customer: boolean;
  customer: Customer;
  influencer?: InfluencerLinkInfo;
};

export type CustomerProfileResponse = {
  customer: Customer;
};

export type SendOtpResponse = {
  token_type: "verification";
  is_registered: boolean;
  verification_token: string;
  expires_in: string;
};

export type VerifyLoginOtpResponse = {
  token_type: "access";
  token: string;
  is_new_customer: boolean;
  customer: Customer;
  influencer?: InfluencerLinkInfo;
};

export type VerifyRegisterOtpResponse = {
  token_type: "registration";
  registration_token: string;
  is_new_customer: boolean;
  mobile: string;
};

export type VerifyResetOtpResponse = {
  token_type: "password_reset";
  reset_token: string;
  mobile: string;
};

export type ResetPasswordResponse = {
  success: boolean;
  message: string;
};

/** @deprecated Use Customer */
export type User = Customer;

export type OrderStatus = "Processing" | "Shipped" | "Delivered";

export type OrderItem = {
  productName: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  mobile: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
};
