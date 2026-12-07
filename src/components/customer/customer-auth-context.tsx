"use client";

import * as React from "react";

export interface CustomerAuthInfo {
  isAuthenticated: boolean;
  userId: string | null;
  email: string | null;
  fullName: string | null;
  username: string | null;
  avatarUrl: string | null;
  phone: string | null;
}

const CustomerAuthContext = React.createContext<CustomerAuthInfo>({
  isAuthenticated: false,
  userId: null,
  email: null,
  fullName: null,
  username: null,
  avatarUrl: null,
  phone: null,
});

export function CustomerAuthProvider({
  value,
  children,
}: {
  value: CustomerAuthInfo;
  children: React.ReactNode;
}) {
  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth(): CustomerAuthInfo {
  return React.useContext(CustomerAuthContext);
}

