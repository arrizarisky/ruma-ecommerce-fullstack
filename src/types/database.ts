export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'partially_shipped'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type ShipmentStatus =
  | 'packed'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered';

export type ClaimType =
  | 'partial_refund'
  | 'sparepart_replacement'
  | 'full_return';

export type ClaimStatus =
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'resolved';

export type PromoDiscountType = 'percentage' | 'fixed';

export type Database = {
  public: {
    Tables: {
      blog_posts: {
        Row: {
          author_name: string;
          category: string;
          content_markdown: string;
          cover_image_url: string;
          created_at: string;
          excerpt: string;
          id: string;
          is_published: boolean;
          published_at: string;
          read_time_minutes: number;
          related_product_ids: string[];
          slug: string;
          title: string;
        };
        Insert: {
          author_name?: string;
          category: string;
          content_markdown: string;
          cover_image_url: string;
          created_at?: string;
          excerpt: string;
          id?: string;
          is_published?: boolean;
          published_at?: string;
          read_time_minutes?: number;
          related_product_ids?: string[];
          slug: string;
          title: string;
        };
        Update: {
          author_name?: string;
          category?: string;
          content_markdown?: string;
          cover_image_url?: string;
          created_at?: string;
          excerpt?: string;
          id?: string;
          is_published?: boolean;
          published_at?: string;
          read_time_minutes?: number;
          related_product_ids?: string[];
          slug?: string;
          title?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          include_assembly: boolean;
          quantity: number;
          updated_at: string;
          user_id: string;
          variant_id: string;
        };
        Insert: {
          id?: string;
          include_assembly?: boolean;
          quantity: number;
          updated_at?: string;
          user_id: string;
          variant_id: string;
        };
        Update: {
          id?: string;
          include_assembly?: boolean;
          quantity?: number;
          updated_at?: string;
          user_id?: string;
          variant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'cart_items_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cart_items_variant_id_fkey';
            columns: ['variant_id'];
            isOneToOne: false;
            referencedRelation: 'product_variants';
            referencedColumns: ['id'];
          },
        ];
      };
      categories: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          room_type: string;
          slug: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          room_type: string;
          slug: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          room_type?: string;
          slug?: string;
        };
        Relationships: [];
      };
      moodboard_items: {
        Row: {
          added_at: string;
          id: string;
          moodboard_id: string;
          product_id: string;
          variant_id: string | null;
        };
        Insert: {
          added_at?: string;
          id?: string;
          moodboard_id: string;
          product_id: string;
          variant_id?: string | null;
        };
        Update: {
          added_at?: string;
          id?: string;
          moodboard_id?: string;
          product_id?: string;
          variant_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'moodboard_items_moodboard_id_fkey';
            columns: ['moodboard_id'];
            isOneToOne: false;
            referencedRelation: 'moodboards';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'moodboard_items_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'moodboard_items_variant_id_fkey';
            columns: ['variant_id'];
            isOneToOne: false;
            referencedRelation: 'product_variants';
            referencedColumns: ['id'];
          },
        ];
      };
      moodboards: {
        Row: {
          canvas_state: Json;
          created_at: string;
          id: string;
          room_length_cm: number | null;
          room_width_cm: number | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          canvas_state?: Json;
          created_at?: string;
          id?: string;
          room_length_cm?: number | null;
          room_width_cm?: number | null;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          canvas_state?: Json;
          created_at?: string;
          id?: string;
          room_length_cm?: number | null;
          room_width_cm?: number | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'moodboards_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      order_items: {
        Row: {
          assembly_fee_snapshot: number;
          id: string;
          include_assembly: boolean;
          order_id: string;
          product_id: string;
          product_name_snapshot: string;
          quantity: number;
          shipment_id: string | null;
          unit_price_snapshot: number;
          variant_id: string;
          variant_label_snapshot: string;
        };
        Insert: {
          assembly_fee_snapshot?: number;
          id?: string;
          include_assembly?: boolean;
          order_id: string;
          product_id: string;
          product_name_snapshot: string;
          quantity: number;
          shipment_id?: string | null;
          unit_price_snapshot: number;
          variant_id: string;
          variant_label_snapshot: string;
        };
        Update: {
          assembly_fee_snapshot?: number;
          id?: string;
          include_assembly?: boolean;
          order_id?: string;
          product_id?: string;
          product_name_snapshot?: string;
          quantity?: number;
          shipment_id?: string | null;
          unit_price_snapshot?: number;
          variant_id?: string;
          variant_label_snapshot?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'order_items_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_shipment_id_fkey';
            columns: ['shipment_id'];
            isOneToOne: false;
            referencedRelation: 'shipments';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_variant_id_fkey';
            columns: ['variant_id'];
            isOneToOne: false;
            referencedRelation: 'product_variants';
            referencedColumns: ['id'];
          },
        ];
      };
      orders: {
        Row: {
          assembly_total: number;
          courier_service: string;
          created_at: string;
          discount_amount: number;
          grand_total: number;
          id: string;
          order_code: string;
          promo_code: string | null;
          shipping_address_encrypted: string;
          shipping_city_name: string;
          shipping_cost: number;
          status: OrderStatus;
          subtotal: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          assembly_total?: number;
          courier_service: string;
          created_at?: string;
          discount_amount?: number;
          grand_total: number;
          id?: string;
          order_code: string;
          promo_code?: string | null;
          shipping_address_encrypted: string;
          shipping_city_name: string;
          shipping_cost?: number;
          status?: OrderStatus;
          subtotal: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          assembly_total?: number;
          courier_service?: string;
          created_at?: string;
          discount_amount?: number;
          grand_total?: number;
          id?: string;
          order_code?: string;
          promo_code?: string | null;
          shipping_address_encrypted?: string;
          shipping_city_name?: string;
          shipping_cost?: number;
          status?: OrderStatus;
          subtotal?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'orders_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      promo_codes: {
        Row: {
          code: string;
          created_at: string;
          description: string | null;
          discount_type: PromoDiscountType;
          discount_value: number;
          expires_at: string | null;
          id: string;
          is_active: boolean;
          max_discount_amount: number | null;
          min_purchase_amount: number;
          new_user_only: boolean;
          per_user_limit: number;
          starts_at: string;
          title: string;
          updated_at: string;
          usage_limit: number | null;
          used_count: number;
        };
        Insert: {
          code: string;
          created_at?: string;
          description?: string | null;
          discount_type: PromoDiscountType;
          discount_value: number;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          max_discount_amount?: number | null;
          min_purchase_amount?: number;
          new_user_only?: boolean;
          per_user_limit?: number;
          starts_at?: string;
          title: string;
          updated_at?: string;
          usage_limit?: number | null;
          used_count?: number;
        };
        Update: {
          code?: string;
          created_at?: string;
          description?: string | null;
          discount_type?: PromoDiscountType;
          discount_value?: number;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          max_discount_amount?: number | null;
          min_purchase_amount?: number;
          new_user_only?: boolean;
          per_user_limit?: number;
          starts_at?: string;
          title?: string;
          updated_at?: string;
          usage_limit?: number | null;
          used_count?: number;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          fraud_status: string | null;
          gross_amount: number;
          id: string;
          midtrans_transaction_id: string | null;
          order_id: string;
          paid_at: string | null;
          payment_type: string | null;
          raw_webhook_payload: Json | null;
          signature_verified: boolean;
          snap_redirect_url: string | null;
          snap_token: string | null;
          transaction_status: string;
          updated_at: string;
        };
        Insert: {
          fraud_status?: string | null;
          gross_amount: number;
          id?: string;
          midtrans_transaction_id?: string | null;
          order_id: string;
          paid_at?: string | null;
          payment_type?: string | null;
          raw_webhook_payload?: Json | null;
          signature_verified?: boolean;
          snap_redirect_url?: string | null;
          snap_token?: string | null;
          transaction_status?: string;
          updated_at?: string;
        };
        Update: {
          fraud_status?: string | null;
          gross_amount?: number;
          id?: string;
          midtrans_transaction_id?: string | null;
          order_id?: string;
          paid_at?: string | null;
          payment_type?: string | null;
          raw_webhook_payload?: Json | null;
          signature_verified?: boolean;
          snap_redirect_url?: string | null;
          snap_token?: string | null;
          transaction_status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'payments_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: true;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      product_variants: {
        Row: {
          color_hex: string;
          color_name: string;
          created_at: string;
          height_cm: number;
          id: string;
          image_url: string;
          length_cm: number;
          material_name: string;
          price: number;
          product_id: string;
          sku: string;
          stock: number;
          weight_gram: number;
          width_cm: number;
        };
        Insert: {
          color_hex: string;
          color_name: string;
          created_at?: string;
          height_cm: number;
          id?: string;
          image_url: string;
          length_cm: number;
          material_name: string;
          price: number;
          product_id: string;
          sku: string;
          stock?: number;
          weight_gram: number;
          width_cm: number;
        };
        Update: {
          color_hex?: string;
          color_name?: string;
          created_at?: string;
          height_cm?: number;
          id?: string;
          image_url?: string;
          length_cm?: number;
          material_name?: string;
          price?: number;
          product_id?: string;
          sku?: string;
          stock?: number;
          weight_gram?: number;
          width_cm?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'product_variants_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          ar_model_url: string | null;
          assembly_available: boolean;
          assembly_difficulty: string | null;
          assembly_fee: number;
          assembly_manual_url: string | null;
          assembly_steps: Json;
          base_price: number;
          category_id: string;
          compact_dimensions: Json | null;
          created_at: string;
          description: string;
          features: string[];
          gallery: Json;
          id: string;
          is_active: boolean;
          is_best_seller: boolean;
          is_customizable: boolean;
          is_multifunctional: boolean;
          is_new: boolean;
          is_space_saver: boolean;
          materials: string[];
          name: string;
          original_price: number | null;
          room_type: string | null;
          slug: string;
          tagline: string | null;
          updated_at: string;
          weight_capacity_kg: number | null;
        };
        Insert: {
          ar_model_url?: string | null;
          assembly_available?: boolean;
          assembly_difficulty?: string | null;
          assembly_fee?: number;
          assembly_manual_url?: string | null;
          assembly_steps?: Json;
          base_price: number;
          category_id: string;
          compact_dimensions?: Json | null;
          created_at?: string;
          description: string;
          features?: string[];
          gallery?: Json;
          id?: string;
          is_active?: boolean;
          is_best_seller?: boolean;
          is_customizable?: boolean;
          is_multifunctional?: boolean;
          is_new?: boolean;
          is_space_saver?: boolean;
          materials?: string[];
          name: string;
          original_price?: number | null;
          room_type?: string | null;
          slug: string;
          tagline?: string | null;
          updated_at?: string;
          weight_capacity_kg?: number | null;
        };
        Update: {
          ar_model_url?: string | null;
          assembly_available?: boolean;
          assembly_difficulty?: string | null;
          assembly_fee?: number;
          assembly_manual_url?: string | null;
          assembly_steps?: Json;
          base_price?: number;
          category_id?: string;
          compact_dimensions?: Json | null;
          created_at?: string;
          description?: string;
          features?: string[];
          gallery?: Json;
          id?: string;
          is_active?: boolean;
          is_best_seller?: boolean;
          is_customizable?: boolean;
          is_multifunctional?: boolean;
          is_new?: boolean;
          is_space_saver?: boolean;
          materials?: string[];
          name?: string;
          original_price?: number | null;
          room_type?: string | null;
          slug?: string;
          tagline?: string | null;
          updated_at?: string;
          weight_capacity_kg?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          full_name: string;
          id: string;
          phone_encrypted: string | null;
          role: UserRole;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id: string;
          phone_encrypted?: string | null;
          role?: UserRole;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          phone_encrypted?: string | null;
          role?: UserRole;
          updated_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          comment: string;
          created_at: string;
          id: string;
          media_urls: string[];
          order_item_id: string;
          product_id: string;
          rating: number;
          room_size_tag: string | null;
          user_id: string;
        };
        Insert: {
          comment: string;
          created_at?: string;
          id?: string;
          media_urls?: string[];
          order_item_id: string;
          product_id: string;
          rating: number;
          room_size_tag?: string | null;
          user_id: string;
        };
        Update: {
          comment?: string;
          created_at?: string;
          id?: string;
          media_urls?: string[];
          order_item_id?: string;
          product_id?: string;
          rating?: number;
          room_size_tag?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reviews_order_item_id_fkey';
            columns: ['order_item_id'];
            isOneToOne: true;
            referencedRelation: 'order_items';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reviews_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reviews_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      room_hotspots: {
        Row: {
          created_at: string;
          default_variant_id: string | null;
          id: string;
          note: string | null;
          product_id: string;
          room_id: string | null;
          room_scene_id: string;
          sort_order: number;
          variant_id: string | null;
          x_percent: number;
          y_percent: number;
        };
        Insert: {
          created_at?: string;
          default_variant_id?: string | null;
          id?: string;
          note?: string | null;
          product_id: string;
          room_id?: string | null;
          room_scene_id: string;
          sort_order?: number;
          variant_id?: string | null;
          x_percent: number;
          y_percent: number;
        };
        Update: {
          created_at?: string;
          default_variant_id?: string | null;
          id?: string;
          note?: string | null;
          product_id?: string;
          room_id?: string | null;
          room_scene_id?: string;
          sort_order?: number;
          variant_id?: string | null;
          x_percent?: number;
          y_percent?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'room_hotspots_default_variant_id_fkey';
            columns: ['default_variant_id'];
            isOneToOne: false;
            referencedRelation: 'product_variants';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'room_hotspots_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'room_hotspots_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'room_hotspots_room_scene_id_fkey';
            columns: ['room_scene_id'];
            isOneToOne: false;
            referencedRelation: 'room_scenes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'room_hotspots_variant_id_fkey';
            columns: ['variant_id'];
            isOneToOne: false;
            referencedRelation: 'product_variants';
            referencedColumns: ['id'];
          },
        ];
      };
      room_scenes: {
        Row: {
          bundle_discount_percent: number;
          created_at: string;
          description: string;
          dimensions_label: string;
          id: string;
          image_url: string;
          is_active: boolean;
          slug: string;
          sort_order: number;
          subtitle: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          bundle_discount_percent?: number;
          created_at?: string;
          description?: string;
          dimensions_label?: string;
          id?: string;
          image_url: string;
          is_active?: boolean;
          slug?: string;
          sort_order?: number;
          subtitle: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          bundle_discount_percent?: number;
          created_at?: string;
          description?: string;
          dimensions_label?: string;
          id?: string;
          image_url?: string;
          is_active?: boolean;
          slug?: string;
          sort_order?: number;
          subtitle?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rooms: {
        Row: {
          cover_image_url: string;
          created_at: string;
          description: string;
          dimensions_label: string;
          id: string;
          is_active: boolean;
          name: string;
          room_type: string;
          slug: string;
        };
        Insert: {
          cover_image_url: string;
          created_at?: string;
          description: string;
          dimensions_label: string;
          id?: string;
          is_active?: boolean;
          name: string;
          room_type: string;
          slug: string;
        };
        Update: {
          cover_image_url?: string;
          created_at?: string;
          description?: string;
          dimensions_label?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          room_type?: string;
          slug?: string;
        };
        Relationships: [];
      };
      shipment_events: {
        Row: {
          description: string;
          event_time: string;
          id: string;
          location: string;
          recorded_by: string | null;
          shipment_id: string;
          status: string;
        };
        Insert: {
          description: string;
          event_time?: string;
          id?: string;
          location: string;
          recorded_by?: string | null;
          shipment_id: string;
          status: string;
        };
        Update: {
          description?: string;
          event_time?: string;
          id?: string;
          location?: string;
          recorded_by?: string | null;
          shipment_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'shipment_events_recorded_by_fkey';
            columns: ['recorded_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'shipment_events_shipment_id_fkey';
            columns: ['shipment_id'];
            isOneToOne: false;
            referencedRelation: 'shipments';
            referencedColumns: ['id'];
          },
        ];
      };
      shipments: {
        Row: {
          courier_name: string;
          created_at: string;
          current_status: ShipmentStatus;
          estimated_delivery: string | null;
          id: string;
          order_id: string;
          package_label: string;
          tracking_number: string;
          updated_at: string;
        };
        Insert: {
          courier_name: string;
          created_at?: string;
          current_status?: ShipmentStatus;
          estimated_delivery?: string | null;
          id?: string;
          order_id: string;
          package_label: string;
          tracking_number: string;
          updated_at?: string;
        };
        Update: {
          courier_name?: string;
          created_at?: string;
          current_status?: ShipmentStatus;
          estimated_delivery?: string | null;
          id?: string;
          order_id?: string;
          package_label?: string;
          tracking_number?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'shipments_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      user_addresses: {
        Row: {
          address_encrypted: string;
          city_id: string;
          city_name: string;
          created_at: string;
          id: string;
          is_default: boolean;
          label: string;
          phone_encrypted: string;
          postal_code: string;
          province_name: string;
          recipient_name: string;
          user_id: string;
        };
        Insert: {
          address_encrypted: string;
          city_id: string;
          city_name: string;
          created_at?: string;
          id?: string;
          is_default?: boolean;
          label?: string;
          phone_encrypted: string;
          postal_code: string;
          province_name: string;
          recipient_name: string;
          user_id: string;
        };
        Update: {
          address_encrypted?: string;
          city_id?: string;
          city_name?: string;
          created_at?: string;
          id?: string;
          is_default?: boolean;
          label?: string;
          phone_encrypted?: string;
          postal_code?: string;
          province_name?: string;
          recipient_name?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_addresses_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      warranty_claims: {
        Row: {
          admin_notes: string | null;
          claim_type: ClaimType;
          created_at: string;
          id: string;
          order_id: string;
          reason: string;
          status: ClaimStatus;
          unboxing_video_url: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          admin_notes?: string | null;
          claim_type: ClaimType;
          created_at?: string;
          id?: string;
          order_id: string;
          reason: string;
          status?: ClaimStatus;
          unboxing_video_url: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          admin_notes?: string | null;
          claim_type?: ClaimType;
          created_at?: string;
          id?: string;
          order_id?: string;
          reason?: string;
          status?: ClaimStatus;
          unboxing_video_url?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'warranty_claims_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'warranty_claims_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      wishlists: {
        Row: {
          created_at: string;
          product_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          product_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          product_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'wishlists_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'wishlists_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_order_atomic: {
        Args: {
          p_courier_service: string;
          p_discount_amount?: number;
          p_items: Json;
          p_order_code: string;
          p_promo_code?: string | null;
          p_shipping_address_encrypted: string;
          p_shipping_city_name: string;
          p_shipping_cost: number;
          p_user_id: string;
        };
        Returns: Json;
      };
      current_user_role: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      restore_order_stock_atomic: {
        Args: {
          p_order_id: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
