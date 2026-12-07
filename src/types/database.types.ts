export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "customer" | "merchant" | "driver" | "admin";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "accepted"
  | "preparing"
  | "ready"
  | "driver_assigned"
  | "picked_up"
  | "delivered"
  | "cancelled";

export type ApprovalStatus = "pending" | "approved" | "rejected";
export type PaymentMethod = "cod" | "qris" | "ewallet" | "va";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          username: string | null;
          phone: string | null;
          avatar_url: string | null;
          role: UserRole;
          is_suspended: boolean;
          notify_order_updates: boolean;
          notify_promos: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          username?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          is_suspended?: boolean;
          notify_order_updates?: boolean;
          notify_promos?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          username?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          is_suspended?: boolean;
          notify_order_updates?: boolean;
          notify_promos?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          address: string;
          lat: number;
          lng: number;
          notes: string | null;
          is_default: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label: string;
          address: string;
          lat: number;
          lng: number;
          notes?: string | null;
          is_default?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          label?: string;
          address?: string;
          lat?: number;
          lng?: number;
          notes?: string | null;
          is_default?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      merchants: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          description: string | null;
          address: string;
          lat: number;
          lng: number;
          logo_url: string | null;
          cover_url: string | null;
          category: string;
          opening_hours: Json;
          is_open: boolean;
          is_verified: boolean;
          rejection_reason: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          rating_avg: number;
          rating_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          slug: string;
          description?: string | null;
          address: string;
          lat?: number;
          lng?: number;
          logo_url?: string | null;
          cover_url?: string | null;
          category?: string;
          opening_hours?: Json;
          is_open?: boolean;
          is_verified?: boolean;
          rejection_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          rating_avg?: number;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          address?: string;
          lat?: number;
          lng?: number;
          logo_url?: string | null;
          cover_url?: string | null;
          category?: string;
          opening_hours?: Json;
          is_open?: boolean;
          is_verified?: boolean;
          rejection_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          rating_avg?: number;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      menu_categories: {
        Row: {
          id: string;
          merchant_id: string;
          name: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          merchant_id: string;
          name: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          merchant_id?: string;
          name?: string;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      menu_items: {
        Row: {
          id: string;
          merchant_id: string;
          category_id: string | null;
          name: string;
          description: string | null;
          price: number;
          image_url: string | null;
          is_available: boolean;
          approval_status: ApprovalStatus;
          rejection_reason: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          merchant_id: string;
          category_id?: string | null;
          name: string;
          description?: string | null;
          price: number;
          image_url?: string | null;
          is_available?: boolean;
          approval_status?: ApprovalStatus;
          rejection_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          merchant_id?: string;
          category_id?: string | null;
          name?: string;
          description?: string | null;
          price?: number;
          image_url?: string | null;
          is_available?: boolean;
          approval_status?: ApprovalStatus;
          rejection_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      drivers: {
        Row: {
          id: string;
          student_id: string;
          university: string;
          ktm_url: string;
          is_verified: boolean;
          rejection_reason: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          is_online: boolean;
          current_lat: number | null;
          current_lng: number | null;
          rating_avg: number;
          rating_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          student_id: string;
          university: string;
          ktm_url: string;
          is_verified?: boolean;
          rejection_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          is_online?: boolean;
          current_lat?: number | null;
          current_lng?: number | null;
          rating_avg?: number;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          university?: string;
          ktm_url?: string;
          is_verified?: boolean;
          rejection_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          is_online?: boolean;
          current_lat?: number | null;
          current_lng?: number | null;
          rating_avg?: number;
          rating_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          customer_id: string;
          merchant_id: string;
          driver_id: string | null;
          status: OrderStatus;
          subtotal: number;
          delivery_fee: number;
          service_fee: number;
          total: number;
          delivery_label: string | null;
          delivery_address: string;
          delivery_lat: number;
          delivery_lng: number;
          delivery_notes: string | null;
          payment_method: PaymentMethod;
          payment_status: PaymentStatus;
          notes: string | null;
          cancel_reason: string | null;
          cancelled_by: string | null;
          paid_at: string | null;
          accepted_at: string | null;
          preparing_at: string | null;
          ready_at: string | null;
          driver_assigned_at: string | null;
          picked_up_at: string | null;
          delivered_at: string | null;
          cancelled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number?: string;
          customer_id: string;
          merchant_id: string;
          driver_id?: string | null;
          status?: OrderStatus;
          subtotal: number;
          delivery_fee: number;
          service_fee: number;
          total: number;
          delivery_label?: string | null;
          delivery_address: string;
          delivery_lat: number;
          delivery_lng: number;
          delivery_notes?: string | null;
          payment_method?: PaymentMethod;
          payment_status?: PaymentStatus;
          notes?: string | null;
          cancel_reason?: string | null;
          cancelled_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: OrderStatus;
          driver_id?: string | null;
          payment_status?: PaymentStatus;
          cancel_reason?: string | null;
          cancelled_by?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          menu_item_id: string | null;
          name: string;
          price: number;
          qty: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          menu_item_id?: string | null;
          name: string;
          price: number;
          qty: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          notes?: string | null;
        };
        Relationships: [];
      };
      order_status_history: {
        Row: {
          id: string;
          order_id: string;
          status: OrderStatus;
          changed_by: string | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          status: OrderStatus;
          changed_by?: string | null;
          note?: string | null;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          order_id: string;
          customer_id: string;
          merchant_id: string;
          driver_id: string | null;
          merchant_rating: number;
          driver_rating: number | null;
          comment: string | null;
          is_hidden: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          customer_id: string;
          merchant_id: string;
          driver_id?: string | null;
          merchant_rating: number;
          driver_rating?: number | null;
          comment?: string | null;
          is_hidden?: boolean;
          created_at?: string;
        };
        Update: {
          is_hidden?: boolean;
        };
        Relationships: [];
      };
      driver_earnings: {
        Row: {
          id: string;
          driver_id: string;
          order_id: string;
          amount: number;
          commission_amount: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          driver_id: string;
          order_id: string;
          amount: number;
          commission_amount?: number;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      app_settings: {
        Row: {
          id: number;
          base_delivery_fee: number;
          per_km_fee: number;
          commission_percent: number;
          service_fee: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          base_delivery_fee?: number;
          per_km_fee?: number;
          commission_percent?: number;
          service_fee?: number;
        };
        Update: {
          base_delivery_fee?: number;
          per_km_fee?: number;
          commission_percent?: number;
          service_fee?: number;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string;
          is_read: boolean;
          link: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          body: string;
          is_read?: boolean;
          link?: string | null;
          created_at?: string;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      create_order: {
        Args: {
          p_merchant_id: string;
          p_items: Json;
          p_delivery_label: string;
          p_delivery_address: string;
          p_delivery_lat: number;
          p_delivery_lng: number;
          p_delivery_notes?: string | null;
          p_payment_method?: PaymentMethod;
          p_notes?: string | null;
        };
        Returns: string;
      };
      claim_order: {
        Args: {
          p_order_id: string;
        };
        Returns: Json;
      };
    };
    Enums: {
      user_role: UserRole;
      order_status: OrderStatus;
      approval_status: ApprovalStatus;
      payment_method: PaymentMethod;
      payment_status: PaymentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
