export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activity_events: {
        Row: {
          created_at: string
          detail: NonNullable<Json>
          device: string
          duration_seconds: number | null
          id: string
          kind: string
          label: string
          path: string
          user_id: string
          visit_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: NonNullable<Json>
          device?: string
          duration_seconds?: number | null
          id?: string
          kind: string
          label?: string
          path?: string
          user_id?: string
          visit_id?: string
        }
        Update: {
          created_at?: string
          detail?: NonNullable<Json>
          device?: string
          duration_seconds?: number | null
          id?: string
          kind?: string
          label?: string
          path?: string
          user_id?: string
          visit_id?: string
        }
        Relationships: []
      }
      ai_access_pauses: {
        Row: {
          created_at: string
          message: string
          scope: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          message: string
          scope: string
        }
        Update: {
          created_at?: string
          message?: string
          scope?: string
        }
        Relationships: []
      }
      ai_admissions: {
        Row: {
          artifact_ref: string | null
          attempts: number
          cost: number
          created_at: string
          expires_at: string
          feature: string
          id: string
          idempotency_key: string
          mode: string
          provider_attempts: number
          provider_calls: number
          provider_state: string
          release_reason: string | null
          settled_at: string | null
          snapshot: NonNullable<Json>
          status: string
          updated_at: string
          usage_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          artifact_ref?: string | null
          attempts?: number
          cost: number
          created_at?: string
          expires_at: string
          feature: string
          id?: string
          idempotency_key: string
          mode: string
          provider_attempts?: number
          provider_calls?: number
          provider_state?: string
          release_reason?: string | null
          settled_at?: string | null
          snapshot?: NonNullable<Json>
          status?: string
          updated_at?: string
          usage_id?: string | null
          user_id: string
        }
        Update: {
          artifact_ref?: string | null
          attempts?: number
          cost?: number
          created_at?: string
          expires_at?: string
          feature?: string
          id?: string
          idempotency_key?: string
          mode?: string
          provider_attempts?: number
          provider_calls?: number
          provider_state?: string
          release_reason?: string | null
          settled_at?: string | null
          snapshot?: NonNullable<Json>
          status?: string
          updated_at?: string
          usage_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_budgets: {
        Row: {
          enabled: boolean
          feature: string
          global_daily_cap: number
          unlimited_daily_cap: number
          updated_at: string
          user_daily_cap: number
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          feature: string
          global_daily_cap: number
          unlimited_daily_cap: number
          updated_at?: string
          user_daily_cap: number
        }
        Update: {
          enabled?: boolean
          feature?: string
          global_daily_cap?: number
          unlimited_daily_cap?: number
          updated_at?: string
          user_daily_cap?: number
        }
        Relationships: []
      }
      ai_provider_usage: {
        Row: {
          admission_id: string
          cost_usd: number | null
          created_at: string
          feature: string
          id: string
          input_tokens: number | null
          model: string | null
          output_tokens: number | null
          total_tokens: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admission_id: string
          cost_usd?: number | null
          created_at?: string
          feature: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          total_tokens?: number | null
          user_id: string
        }
        Update: {
          admission_id?: string
          cost_usd?: number | null
          created_at?: string
          feature?: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          total_tokens?: number | null
          user_id?: string
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          created_at: string
          feature: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feature?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      app_email_deliveries: {
        Row: {
          completed_at: string | null
          delivery_key: string
          last_code: string | null
          lease_at: string | null
          lease_token: string | null
          status: string
          template: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          delivery_key: string
          last_code?: string | null
          lease_at?: string | null
          lease_token?: string | null
          status: string
          template: string
        }
        Update: {
          completed_at?: string | null
          delivery_key?: string
          last_code?: string | null
          lease_at?: string | null
          lease_token?: string | null
          status?: string
          template?: string
        }
        Relationships: []
      }
      archive_correction_notes: {
        Row: {
          area: string
          chapter_key: string
          chart_snapshot: string
          created_at: string
          differs: number
          id: string
          notes: NonNullable<Json>
          owner_id: string
          source_checksum: string
        }
        ComputedFields: never
        Insert: {
          area: string
          chapter_key: string
          chart_snapshot: string
          created_at?: string
          differs?: number
          id?: string
          notes: NonNullable<Json>
          owner_id?: string
          source_checksum: string
        }
        Update: {
          area?: string
          chapter_key?: string
          chart_snapshot?: string
          created_at?: string
          differs?: number
          id?: string
          notes?: NonNullable<Json>
          owner_id?: string
          source_checksum?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          admin_id: string
          after: Json | null
          before: Json | null
          created_at: string
          id: string
          summary: string
          target_id: string
          target_table: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          summary?: string
          target_id?: string
          target_table?: string
        }
        Update: {
          action?: string
          admin_id?: string
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          summary?: string
          target_id?: string
          target_table?: string
        }
        Relationships: []
      }
      billing_subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          product_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id: string
          product_id: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          product_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string
          author_name: string
          body: string
          created_at: string
          id: string
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name: string
          body: string
          created_at?: string
          id?: string
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      book_costing: {
        Row: {
          delivery_cents: number
          edition: string
          fees_cents: number
          print_cents: number
          quote_source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          delivery_cents?: number
          edition: string
          fees_cents?: number
          print_cents?: number
          quote_source?: string
          updated_at?: string
        }
        Update: {
          delivery_cents?: number
          edition?: string
          fees_cents?: number
          print_cents?: number
          quote_source?: string
          updated_at?: string
        }
        Relationships: []
      }
      book_gift_claims: {
        Row: {
          claimed_at: string | null
          created_at: string
          expires_at: string
          id: string
          order_id: string
          recipient_birth: Json | null
          recipient_id: string | null
          revoked_at: string | null
          shipping_address: Json | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          order_id: string
          recipient_birth?: Json | null
          recipient_id?: string | null
          revoked_at?: string | null
          shipping_address?: Json | null
          token_hash: string
        }
        Update: {
          claimed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          order_id?: string
          recipient_birth?: Json | null
          recipient_id?: string | null
          revoked_at?: string | null
          shipping_address?: Json | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_gift_claims_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "book_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      book_order_events: {
        Row: {
          actor: string
          created_at: string
          id: string
          note: string
          order_id: string
          previous_status: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor: string
          created_at?: string
          id?: string
          note?: string
          order_id: string
          previous_status?: string | null
          status: string
          user_id: string
        }
        Update: {
          actor?: string
          created_at?: string
          id?: string
          note?: string
          order_id?: string
          previous_status?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "book_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      book_orders: {
        Row: {
          admin_note: string
          base_price_cents: number
          carrier: string
          chart_snapshot: string | null
          checkout_lease: string | null
          checkout_lease_at: string | null
          checkout_session_id: string | null
          cover_path: string | null
          cover_style: string
          created_at: string
          edition: string
          environment: string
          extra_sections: NonNullable<Json>
          extras_cents: number | null
          final_pdf_path: string | null
          format: string
          gift: boolean
          gift_message: string
          id: string
          lulu_reference: string
          manuscript_pages: number | null
          manuscript_path: string | null
          payment_currency: string | null
          payment_event_at: string | null
          payment_hold: string | null
          payment_intent_id: string | null
          payment_tax_cents: number | null
          payment_total_cents: number | null
          pdf_ready_at: string | null
          recipient_birth: Json | null
          recipient_email: string
          recipient_name: string
          recipient_notified_at: string | null
          shipped_at: string | null
          shipping_address: NonNullable<Json>
          shipping_cents: number | null
          status: string
          tracking_number: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string
          base_price_cents?: number
          carrier?: string
          chart_snapshot?: string | null
          checkout_lease?: string | null
          checkout_lease_at?: string | null
          checkout_session_id?: string | null
          cover_path?: string | null
          cover_style?: string
          created_at?: string
          edition?: string
          environment?: string
          extra_sections?: NonNullable<Json>
          extras_cents?: number | null
          final_pdf_path?: string | null
          format?: string
          gift?: boolean
          gift_message?: string
          id?: string
          lulu_reference?: string
          manuscript_pages?: number | null
          manuscript_path?: string | null
          payment_currency?: string | null
          payment_event_at?: string | null
          payment_hold?: string | null
          payment_intent_id?: string | null
          payment_tax_cents?: number | null
          payment_total_cents?: number | null
          pdf_ready_at?: string | null
          recipient_birth?: Json | null
          recipient_email?: string
          recipient_name?: string
          recipient_notified_at?: string | null
          shipped_at?: string | null
          shipping_address?: NonNullable<Json>
          shipping_cents?: number | null
          status?: string
          tracking_number?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string
          base_price_cents?: number
          carrier?: string
          chart_snapshot?: string | null
          checkout_lease?: string | null
          checkout_lease_at?: string | null
          checkout_session_id?: string | null
          cover_path?: string | null
          cover_style?: string
          created_at?: string
          edition?: string
          environment?: string
          extra_sections?: NonNullable<Json>
          extras_cents?: number | null
          final_pdf_path?: string | null
          format?: string
          gift?: boolean
          gift_message?: string
          id?: string
          lulu_reference?: string
          manuscript_pages?: number | null
          manuscript_path?: string | null
          payment_currency?: string | null
          payment_event_at?: string | null
          payment_hold?: string | null
          payment_intent_id?: string | null
          payment_tax_cents?: number | null
          payment_total_cents?: number | null
          pdf_ready_at?: string | null
          recipient_birth?: Json | null
          recipient_email?: string
          recipient_name?: string
          recipient_notified_at?: string | null
          shipped_at?: string | null
          shipping_address?: NonNullable<Json>
          shipping_cents?: number | null
          status?: string
          tracking_number?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bookmarks: {
        Row: {
          created_at: string
          id: string
          note: string
          owner_id: string
          path: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string
          owner_id?: string
          path: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string
          owner_id?: string
          path?: string
          title?: string
        }
        Relationships: []
      }
      brand_email_subscribers: {
        Row: {
          confirm_token: string
          confirmed_at: string | null
          consent_at: string
          consent_version: string
          created_at: string
          email: string
          form_path: string | null
          id: string
          source: string
          welcome_status: string
        }
        ComputedFields: never
        Insert: {
          confirm_token?: string
          confirmed_at?: string | null
          consent_at?: string
          consent_version?: string
          created_at?: string
          email: string
          form_path?: string | null
          id?: string
          source?: string
          welcome_status?: string
        }
        Update: {
          confirm_token?: string
          confirmed_at?: string | null
          consent_at?: string
          consent_version?: string
          created_at?: string
          email?: string
          form_path?: string | null
          id?: string
          source?: string
          welcome_status?: string
        }
        Relationships: []
      }
      chart_shares: {
        Row: {
          enabled: boolean
          owner_id: string
          updated_at: string
          viewer_email: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          owner_id: string
          updated_at?: string
          viewer_email: string
        }
        Update: {
          enabled?: boolean
          owner_id?: string
          updated_at?: string
          viewer_email?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          owner_id: string
          passages: Json | null
          role: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          conversation_id: string
          created_at?: string
          id?: string
          owner_id?: string
          passages?: Json | null
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          owner_id?: string
          passages?: Json | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      comic_issue_art: {
        Row: {
          created_at: string
          created_by: string | null
          height: number
          issue_id: string
          page_n: number
          panel_i: number
          path: string
          scene: string
          updated_at: string
          width: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          height: number
          issue_id: string
          page_n: number
          panel_i: number
          path: string
          scene?: string
          updated_at?: string
          width: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          height?: number
          issue_id?: string
          page_n?: number
          panel_i?: number
          path?: string
          scene?: string
          updated_at?: string
          width?: number
        }
        Relationships: [
          {
            foreignKeyName: "comic_issue_art_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "comic_issues"
            referencedColumns: ["id"]
          },
        ]
      }
      comic_issues: {
        Row: {
          admin_note: string
          carrier: string
          chart_snapshot: string | null
          cover_path: string | null
          created_at: string
          id: string
          issue_month: string
          issue_number: number
          print_pdf_at: string | null
          print_pdf_path: string | null
          print_report: Json | null
          script: NonNullable<Json>
          shipped_at: string | null
          status: string
          subscription_id: string
          title: string
          tracking_number: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string
          carrier?: string
          chart_snapshot?: string | null
          cover_path?: string | null
          created_at?: string
          id?: string
          issue_month: string
          issue_number?: number
          print_pdf_at?: string | null
          print_pdf_path?: string | null
          print_report?: Json | null
          script?: NonNullable<Json>
          shipped_at?: string | null
          status?: string
          subscription_id: string
          title?: string
          tracking_number?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string
          carrier?: string
          chart_snapshot?: string | null
          cover_path?: string | null
          created_at?: string
          id?: string
          issue_month?: string
          issue_number?: number
          print_pdf_at?: string | null
          print_pdf_path?: string | null
          print_report?: Json | null
          script?: NonNullable<Json>
          shipped_at?: string | null
          status?: string
          subscription_id?: string
          title?: string
          tracking_number?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comic_issues_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "comic_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      comic_lulu_print_jobs: {
        Row: {
          arrival_max: string | null
          arrival_min: string | null
          carrier_name: string
          cover_path: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          environment: string
          id: string
          interior_path: string | null
          issue_id: string
          lulu_job_id: number | null
          page_count: number
          pod_package_id: string
          shipping_level: string
          status: string
          status_message: string
          total_cost_cents: number | null
          tracking_id: string
          tracking_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrival_max?: string | null
          arrival_min?: string | null
          carrier_name?: string
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          environment: string
          id?: string
          interior_path?: string | null
          issue_id: string
          lulu_job_id?: number | null
          page_count: number
          pod_package_id: string
          shipping_level: string
          status?: string
          status_message?: string
          total_cost_cents?: number | null
          tracking_id?: string
          tracking_url?: string
          updated_at?: string
        }
        Update: {
          arrival_max?: string | null
          arrival_min?: string | null
          carrier_name?: string
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          environment?: string
          id?: string
          interior_path?: string | null
          issue_id?: string
          lulu_job_id?: number | null
          page_count?: number
          pod_package_id?: string
          shipping_level?: string
          status?: string
          status_message?: string
          total_cost_cents?: number | null
          tracking_id?: string
          tracking_url?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comic_lulu_print_jobs_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "comic_issues"
            referencedColumns: ["id"]
          },
        ]
      }
      comic_print_runs: {
        Row: {
          actual_cents: number | null
          created_at: string
          due_date: string | null
          id: string
          issue_month: string
          notes: string
          order_ref: string
          printer: string
          quantity: number
          quote_cents: number | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          actual_cents?: number | null
          created_at?: string
          due_date?: string | null
          id?: string
          issue_month: string
          notes?: string
          order_ref?: string
          printer?: string
          quantity?: number
          quote_cents?: number | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          actual_cents?: number | null
          created_at?: string
          due_date?: string | null
          id?: string
          issue_month?: string
          notes?: string
          order_ref?: string
          printer?: string
          quantity?: number
          quote_cents?: number | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      comic_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          checkout_session_id: string | null
          created_at: string
          current_period_end: string | null
          environment: string
          id: string
          paused_until: string | null
          plan: string
          shipping_address: NonNullable<Json>
          skip_months: string[]
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          checkout_session_id?: string | null
          created_at?: string
          current_period_end?: string | null
          environment: string
          id?: string
          paused_until?: string | null
          plan: string
          shipping_address?: NonNullable<Json>
          skip_months?: string[]
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          checkout_session_id?: string | null
          created_at?: string
          current_period_end?: string | null
          environment?: string
          id?: string
          paused_until?: string | null
          plan?: string
          shipping_address?: NonNullable<Json>
          skip_months?: string[]
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_posts: {
        Row: {
          author_id: string
          author_name: string
          body: string
          category: string
          created_at: string
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name: string
          body: string
          category?: string
          created_at?: string
          id?: string
          title: string
        }
        Update: {
          author_id?: string
          author_name?: string
          body?: string
          category?: string
          created_at?: string
          id?: string
          title?: string
        }
        Relationships: []
      }
      community_replies: {
        Row: {
          author_id: string
          author_name: string
          body: string
          created_at: string
          id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name: string
          body: string
          created_at?: string
          id?: string
          post_id: string
        }
        Update: {
          author_id?: string
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_replies_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled_at: string | null
          id: string
          message: string
          name: string
          notify_error: string | null
          notify_status: string
          sender_id: string | null
          source_path: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled_at?: string | null
          id?: string
          message: string
          name: string
          notify_error?: string | null
          notify_status?: string
          sender_id?: string | null
          source_path?: string
          topic?: string
        }
        Update: {
          created_at?: string
          email?: string
          handled_at?: string | null
          id?: string
          message?: string
          name?: string
          notify_error?: string | null
          notify_status?: string
          sender_id?: string | null
          source_path?: string
          topic?: string
        }
        Relationships: []
      }
      context_flags: {
        Row: {
          answer: string | null
          created_at: string
          general: boolean
          id: string
          status: string
          topic: string
          updated_at: string
          use_in_book: boolean
          use_in_comic: boolean
          use_in_readings: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          created_at?: string
          general?: boolean
          id?: string
          status?: string
          topic: string
          updated_at?: string
          use_in_book?: boolean
          use_in_comic?: boolean
          use_in_readings?: boolean
          user_id?: string
        }
        Update: {
          answer?: string | null
          created_at?: string
          general?: boolean
          id?: string
          status?: string
          topic?: string
          updated_at?: string
          use_in_book?: boolean
          use_in_comic?: boolean
          use_in_readings?: boolean
          user_id?: string
        }
        Relationships: []
      }
      counselor_private_profiles: {
        Row: {
          content: string
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          key: string
          updated_at?: string
        }
        Update: {
          content?: string
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      credit_grants: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          note: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          note?: string
          reason: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          note?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_ledger: {
        Row: {
          amount_cents: number | null
          created_at: string
          delta: number
          environment: string
          id: string
          reason: string
          ref: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          created_at?: string
          delta: number
          environment?: string
          id?: string
          reason: string
          ref?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number | null
          created_at?: string
          delta?: number
          environment?: string
          id?: string
          reason?: string
          ref?: string | null
          user_id?: string
        }
        Relationships: []
      }
      custom_pages: {
        Row: {
          brief: string
          content: string
          created_at: string
          id: string
          menu_group: string
          owner_id: string
          passages: Json | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brief?: string
          content?: string
          created_at?: string
          id?: string
          menu_group?: string
          owner_id: string
          passages?: Json | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          brief?: string
          content?: string
          created_at?: string
          id?: string
          menu_group?: string
          owner_id?: string
          passages?: Json | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dev_items: {
        Row: {
          area: string
          blocker: string
          cost_cents: number | null
          created_at: string
          details: string
          done_at: string | null
          id: string
          kind: string
          priority: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          blocker?: string
          cost_cents?: number | null
          created_at?: string
          details?: string
          done_at?: string | null
          id?: string
          kind?: string
          priority?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          area?: string
          blocker?: string
          cost_cents?: number | null
          created_at?: string
          details?: string
          done_at?: string | null
          id?: string
          kind?: string
          priority?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      document_overrides: {
        Row: {
          doc_key: string
          hidden: boolean
          note: string | null
          sort_order: number | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          doc_key: string
          hidden?: boolean
          note?: string | null
          sort_order?: number | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          doc_key?: string
          hidden?: boolean
          note?: string | null
          sort_order?: number | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      dream_entries: {
        Row: {
          ai_reading: string | null
          ai_reading_at: string | null
          body: string
          created_at: string
          dream_date: string
          dream_time: string
          feelings: string[]
          id: string
          recurring: boolean
          updated_at: string
          use_in_book: boolean
          use_in_comic: boolean
          use_in_readings: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_reading?: string | null
          ai_reading_at?: string | null
          body: string
          created_at?: string
          dream_date?: string
          dream_time?: string
          feelings?: string[]
          id?: string
          recurring?: boolean
          updated_at?: string
          use_in_book?: boolean
          use_in_comic?: boolean
          use_in_readings?: boolean
          user_id?: string
        }
        Update: {
          ai_reading?: string | null
          ai_reading_at?: string | null
          body?: string
          created_at?: string
          dream_date?: string
          dream_time?: string
          feelings?: string[]
          id?: string
          recurring?: boolean
          updated_at?: string
          use_in_book?: boolean
          use_in_comic?: boolean
          use_in_readings?: boolean
          user_id?: string
        }
        Relationships: []
      }
      edition_access: {
        Row: {
          created_at: string
          edition: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          edition: string
          email: string
        }
        Update: {
          created_at?: string
          edition?: string
          email?: string
        }
        Relationships: []
      }
      edition_document_checks: {
        Row: {
          area: string
          chapter_key: string
          chapter_sha256: string
          created_at: string
          file_bytes: number
          file_name: string
          file_sha256: string
          id: string
          owner_id: string
          paragraphs_changed: number
          paragraphs_only_document: number
          paragraphs_only_saved: number
          paragraphs_same: number
        }
        ComputedFields: never
        Insert: {
          area: string
          chapter_key: string
          chapter_sha256: string
          created_at?: string
          file_bytes: number
          file_name: string
          file_sha256: string
          id?: string
          owner_id?: string
          paragraphs_changed: number
          paragraphs_only_document: number
          paragraphs_only_saved: number
          paragraphs_same: number
        }
        Update: {
          area?: string
          chapter_key?: string
          chapter_sha256?: string
          created_at?: string
          file_bytes?: number
          file_name?: string
          file_sha256?: string
          id?: string
          owner_id?: string
          paragraphs_changed?: number
          paragraphs_only_document?: number
          paragraphs_only_saved?: number
          paragraphs_same?: number
        }
        Relationships: []
      }
      edition_shares: {
        Row: {
          area: string | null
          chapter_id: string | null
          chapter_title: string
          created_at: string
          created_by: string | null
          edition: string
          id: string
          recipient_email: string
          scope: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          chapter_id?: string | null
          chapter_title?: string
          created_at?: string
          created_by?: string | null
          edition: string
          id?: string
          recipient_email: string
          scope: string
        }
        Update: {
          area?: string | null
          chapter_id?: string | null
          chapter_title?: string
          created_at?: string
          created_by?: string | null
          edition?: string
          id?: string
          recipient_email?: string
          scope?: string
        }
        Relationships: []
      }
      generated_pages: {
        Row: {
          chart_snapshot: string | null
          content: string
          created_at: string
          id: string
          image_path: string | null
          owner_id: string
          page_key: string
          section: string
          status: string
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          chart_snapshot?: string | null
          content?: string
          created_at?: string
          id?: string
          image_path?: string | null
          owner_id: string
          page_key: string
          section?: string
          status?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Update: {
          chart_snapshot?: string | null
          content?: string
          created_at?: string
          id?: string
          image_path?: string | null
          owner_id?: string
          page_key?: string
          section?: string
          status?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      investor_access: {
        Row: {
          created_at: string
          email: string
          invited_by: string | null
          note: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          invited_by?: string | null
          note?: string
        }
        Update: {
          created_at?: string
          email?: string
          invited_by?: string | null
          note?: string
        }
        Relationships: []
      }
      library_items: {
        Row: {
          belongs_to: string
          category: string | null
          chart_snapshot: string | null
          cover_path: string | null
          created_at: string
          description: string | null
          file_name: string
          file_path: string
          id: string
          kind: string
          mime_type: string | null
          owner_id: string
          sections: Json | null
          shared_with_space: boolean
          size_bytes: number | null
          title: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          belongs_to?: string
          category?: string | null
          chart_snapshot?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          file_name: string
          file_path: string
          id?: string
          kind?: string
          mime_type?: string | null
          owner_id?: string
          sections?: Json | null
          shared_with_space?: boolean
          size_bytes?: number | null
          title: string
          workspace_id?: string | null
        }
        Update: {
          belongs_to?: string
          category?: string | null
          chart_snapshot?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          file_name?: string
          file_path?: string
          id?: string
          kind?: string
          mime_type?: string | null
          owner_id?: string
          sections?: Json | null
          shared_with_space?: boolean
          size_bytes?: number | null
          title?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "library_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "spaces"
            referencedColumns: ["id"]
          },
        ]
      }
      lulu_print_jobs: {
        Row: {
          arrival_max: string | null
          arrival_min: string | null
          carrier_name: string
          cover_path: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          environment: string
          id: string
          interior_path: string | null
          lulu_job_id: number | null
          order_id: string
          page_count: number
          pod_package_id: string
          shipping_level: string
          status: string
          status_message: string
          total_cost_cents: number | null
          tracking_id: string
          tracking_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrival_max?: string | null
          arrival_min?: string | null
          carrier_name?: string
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          environment: string
          id?: string
          interior_path?: string | null
          lulu_job_id?: number | null
          order_id: string
          page_count: number
          pod_package_id: string
          shipping_level: string
          status?: string
          status_message?: string
          total_cost_cents?: number | null
          tracking_id?: string
          tracking_url?: string
          updated_at?: string
        }
        Update: {
          arrival_max?: string | null
          arrival_min?: string | null
          carrier_name?: string
          cover_path?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          environment?: string
          id?: string
          interior_path?: string | null
          lulu_job_id?: number | null
          order_id?: string
          page_count?: number
          pod_package_id?: string
          shipping_level?: string
          status?: string
          status_message?: string
          total_cost_cents?: number | null
          tracking_id?: string
          tracking_url?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lulu_print_jobs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "book_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_pages: {
        Row: {
          body: string
          created_at: string
          cta_label: string
          cta_link: string
          headline: string
          id: string
          published: boolean
          slug: string
          subheadline: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          cta_label?: string
          cta_link?: string
          headline?: string
          id?: string
          published?: boolean
          slug: string
          subheadline?: string
          title?: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          cta_label?: string
          cta_link?: string
          headline?: string
          id?: string
          published?: boolean
          slug?: string
          subheadline?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_characters: {
        Row: {
          character_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          character_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      newsletter_campaigns: {
        Row: {
          body_md: string
          created_at: string
          created_by: string
          id: string
          preview_text: string
          scheduled_at: string | null
          segment: string
          sent_at: string | null
          status: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_md?: string
          created_at?: string
          created_by: string
          id?: string
          preview_text?: string
          scheduled_at?: string | null
          segment?: string
          sent_at?: string | null
          status?: string
          subject?: string
          title: string
          updated_at?: string
        }
        Update: {
          body_md?: string
          created_at?: string
          created_by?: string
          id?: string
          preview_text?: string
          scheduled_at?: string | null
          segment?: string
          sent_at?: string | null
          status?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      observation_log: {
        Row: {
          created_at: string
          id: string
          location: string
          notes: string
          observed_at: string
          owner_id: string
          tags: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          location?: string
          notes?: string
          observed_at: string
          owner_id?: string
          tags?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          location?: string
          notes?: string
          observed_at?: string
          owner_id?: string
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      official_editions: {
        Row: {
          birth: NonNullable<Json>
          birth_source: string
          display_name: string
          edition: string
          owner_emails: string[]
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth?: NonNullable<Json>
          birth_source?: string
          display_name: string
          edition: string
          owner_emails?: string[]
          sort_order?: number
          updated_at?: string
        }
        Update: {
          birth?: NonNullable<Json>
          birth_source?: string
          display_name?: string
          edition?: string
          owner_emails?: string[]
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      payment_webhook_events: {
        Row: {
          attempts: number
          environment: string
          event_id: string
          event_type: string
          last_error: string
          object_id: string
          processed_at: string | null
          received_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          environment: string
          event_id: string
          event_type: string
          last_error?: string
          object_id?: string
          processed_at?: string | null
          received_at?: string
          status?: string
        }
        Update: {
          attempts?: number
          environment?: string
          event_id?: string
          event_type?: string
          last_error?: string
          object_id?: string
          processed_at?: string | null
          received_at?: string
          status?: string
        }
        Relationships: []
      }
      personal_context: {
        Row: {
          body: string
          created_at: string
          id: string
          owner_id: string
          purposes: string[] | null
          title: string
          updated_at: string
          use_in_generation: boolean
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          owner_id: string
          purposes?: string[] | null
          title: string
          updated_at?: string
          use_in_generation?: boolean
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          owner_id?: string
          purposes?: string[] | null
          title?: string
          updated_at?: string
          use_in_generation?: boolean
        }
        Relationships: []
      }
      plan_grants: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          note: string
          reason: string
          starts_at: string
          tier: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          note?: string
          reason: string
          starts_at?: string
          tier: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          note?: string
          reason?: string
          starts_at?: string
          tier?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      profiles: {
        Row: {
          birth_date: string | null
          birth_time: string | null
          chart: Json | null
          created_at: string
          display_name: string
          generation_cancelled: boolean
          house_system: string
          id: string
          lat: number | null
          lon: number | null
          node_mode: string
          onboarded_at: string | null
          pen_name: string | null
          pen_name_enabled: boolean
          place_label: string
          reading_tone: string
          sex: string
          tz: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          birth_time?: string | null
          chart?: Json | null
          created_at?: string
          display_name?: string
          generation_cancelled?: boolean
          house_system?: string
          id: string
          lat?: number | null
          lon?: number | null
          node_mode?: string
          onboarded_at?: string | null
          pen_name?: string | null
          pen_name_enabled?: boolean
          place_label?: string
          reading_tone?: string
          sex?: string
          tz?: string
          updated_at?: string
        }
        Update: {
          birth_date?: string | null
          birth_time?: string | null
          chart?: Json | null
          created_at?: string
          display_name?: string
          generation_cancelled?: boolean
          house_system?: string
          id?: string
          lat?: number | null
          lon?: number | null
          node_mode?: string
          onboarded_at?: string | null
          pen_name?: string | null
          pen_name_enabled?: boolean
          place_label?: string
          reading_tone?: string
          sex?: string
          tz?: string
          updated_at?: string
        }
        Relationships: []
      }
      public_form_hits: {
        Row: {
          bucket: string
          created_at: string
          id: number
          key_hash: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          id?: number
          key_hash: string
        }
        Update: {
          bucket?: string
          created_at?: string
          id?: number
          key_hash?: string
        }
        Relationships: []
      }
      reading_progress: {
        Row: {
          created_at: string
          id: string
          last_read_at: string
          owner_id: string
          path: string
          progress: number
          section_id: string | null
          section_title: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_read_at?: string
          owner_id?: string
          path: string
          progress?: number
          section_id?: string | null
          section_title?: string | null
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          last_read_at?: string
          owner_id?: string
          path?: string
          progress?: number
          section_id?: string | null
          section_title?: string | null
          title?: string
        }
        Relationships: []
      }
      reading_versions: {
        Row: {
          chart_snapshot: string | null
          content: string
          content_sha256: string
          created_at: string
          id: string
          library_revision: string | null
          model: string | null
          origin: string
          owner_id: string
          page_key: string
          section: string
          status: string
          title: string
          tone: string | null
          version_no: number
        }
        ComputedFields: never
        Insert: {
          chart_snapshot?: string | null
          content: string
          content_sha256: string
          created_at?: string
          id?: string
          library_revision?: string | null
          model?: string | null
          origin?: string
          owner_id: string
          page_key: string
          section?: string
          status: string
          title?: string
          tone?: string | null
          version_no: number
        }
        Update: {
          chart_snapshot?: string | null
          content?: string
          content_sha256?: string
          created_at?: string
          id?: string
          library_revision?: string | null
          model?: string | null
          origin?: string
          owner_id?: string
          page_key?: string
          section?: string
          status?: string
          title?: string
          tone?: string | null
          version_no?: number
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          code: string
          converted_at: string | null
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          code: string
          converted_at?: string | null
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
          status?: string
        }
        Update: {
          code?: string
          converted_at?: string | null
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
          status?: string
        }
        Relationships: []
      }
      relationships: {
        Row: {
          birth_date: string
          birth_time: string | null
          created_at: string
          id: string
          lat: number
          lon: number
          name: string
          notes: string
          owner_id: string
          place_label: string
          relation: string
          sex: string
          tz: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_date: string
          birth_time?: string | null
          created_at?: string
          id?: string
          lat: number
          lon: number
          name: string
          notes?: string
          owner_id: string
          place_label?: string
          relation?: string
          sex?: string
          tz: string
          updated_at?: string
        }
        Update: {
          birth_date?: string
          birth_time?: string | null
          created_at?: string
          id?: string
          lat?: number
          lon?: number
          name?: string
          notes?: string
          owner_id?: string
          place_label?: string
          relation?: string
          sex?: string
          tz?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_affirmations: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          source: string
          text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id: string
          source?: string
          text: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          source?: string
          text?: string
        }
        Relationships: []
      }
      shared_account_refs: {
        Row: {
          account_owner: string
          created_at: string
          created_by: string
          id: string
          notes: string
          service_name: string
          space_key: string
          updated_at: string
          url: string
          username: string
        }
        ComputedFields: never
        Insert: {
          account_owner?: string
          created_at?: string
          created_by?: string
          id?: string
          notes?: string
          service_name: string
          space_key?: string
          updated_at?: string
          url?: string
          username?: string
        }
        Update: {
          account_owner?: string
          created_at?: string
          created_by?: string
          id?: string
          notes?: string
          service_name?: string
          space_key?: string
          updated_at?: string
          url?: string
          username?: string
        }
        Relationships: []
      }
      shared_annotations: {
        Row: {
          author_id: string
          created_at: string
          document_id: string
          edited_at: string | null
          id: string
          note: string
          page: number | null
          quote: string
          space_key: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          document_id: string
          edited_at?: string | null
          id?: string
          note: string
          page?: number | null
          quote?: string
          space_key?: string
        }
        Update: {
          author_id?: string
          created_at?: string
          document_id?: string
          edited_at?: string | null
          id?: string
          note?: string
          page?: number | null
          quote?: string
          space_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_annotations_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "shared_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_attachments: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          id: string
          message_id: string | null
          mime_type: string | null
          post_id: string | null
          size_bytes: number | null
          space_key: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          id?: string
          message_id?: string | null
          mime_type?: string | null
          post_id?: string | null
          size_bytes?: number | null
          space_key?: string
          uploaded_by?: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          message_id?: string | null
          mime_type?: string | null
          post_id?: string | null
          size_bytes?: number | null
          space_key?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "shared_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shared_attachments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "shared_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_conversation_reads: {
        Row: {
          conversation_id: string
          last_read_at: string
          space_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          last_read_at?: string
          space_key?: string
          user_id?: string
        }
        Update: {
          conversation_id?: string
          last_read_at?: string
          space_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_conversation_reads_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "shared_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_conversations: {
        Row: {
          created_at: string
          created_by: string
          id: string
          kind: string
          space_key: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          space_key?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          space_key?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      shared_documents: {
        Row: {
          created_at: string
          description: string
          file_name: string
          file_path: string
          id: string
          mime_type: string | null
          size_bytes: number | null
          space_key: string
          title: string
          updated_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          file_name: string
          file_path: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          space_key?: string
          title: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          description?: string
          file_name?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          space_key?: string
          title?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      shared_future_topics: {
        Row: {
          created_at: string
          created_by: string
          details: string
          id: string
          space_key: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          details?: string
          id?: string
          space_key?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          details?: string
          id?: string
          space_key?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      shared_item_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          item_id: string
          item_type: string
          space_key: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          id?: string
          item_id: string
          item_type: string
          space_key?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string
          space_key?: string
        }
        Relationships: []
      }
      shared_item_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          item_id: string
          item_type: string
          space_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          item_id: string
          item_type: string
          space_key?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          item_id?: string
          item_type?: string
          space_key?: string
          user_id?: string
        }
        Relationships: []
      }
      shared_media: {
        Row: {
          caption: string
          created_at: string
          file_name: string
          file_path: string
          folder_id: string | null
          id: string
          mime_type: string | null
          size_bytes: number | null
          space_key: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          caption?: string
          created_at?: string
          file_name: string
          file_path: string
          folder_id?: string | null
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          space_key?: string
          uploaded_by?: string
        }
        Update: {
          caption?: string
          created_at?: string
          file_name?: string
          file_path?: string
          folder_id?: string | null
          id?: string
          mime_type?: string | null
          size_bytes?: number | null
          space_key?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_media_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "shared_media_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_media_folders: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
          space_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          space_key?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          space_key?: string
        }
        Relationships: []
      }
      shared_message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          space_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          space_key?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          space_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "shared_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          edited_at: string | null
          id: string
          reply_to_id: string | null
          sender_id: string
          space_key: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          conversation_id: string
          created_at?: string
          edited_at?: string | null
          id?: string
          reply_to_id?: string | null
          sender_id?: string
          space_key?: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          reply_to_id?: string | null
          sender_id?: string
          space_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "shared_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shared_messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "shared_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_notes: {
        Row: {
          body: string
          created_at: string
          created_by: string
          id: string
          space_key: string
          title: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          space_key?: string
          title: string
          updated_at?: string
          updated_by?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          space_key?: string
          title?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      shared_posts: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          space_key: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          id?: string
          space_key?: string
          title?: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          space_key?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      shared_recommendations: {
        Row: {
          author_id: string
          category: string
          created_at: string
          id: string
          link: string
          note: string
          space_key: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          category?: string
          created_at?: string
          id?: string
          link?: string
          note?: string
          space_key?: string
          title: string
        }
        Update: {
          author_id?: string
          category?: string
          created_at?: string
          id?: string
          link?: string
          note?: string
          space_key?: string
          title?: string
        }
        Relationships: []
      }
      shared_space_prefs: {
        Row: {
          active_space: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_space: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active_space?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      shared_wondering_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          edited_at: string | null
          id: string
          space_key: string
          wondering_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          edited_at?: string | null
          id?: string
          space_key?: string
          wondering_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          space_key?: string
          wondering_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_wondering_comments_wondering_id_fkey"
            columns: ["wondering_id"]
            isOneToOne: false
            referencedRelation: "shared_wonderings"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_wondering_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          space_key: string
          user_id: string
          wondering_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          space_key?: string
          user_id?: string
          wondering_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          space_key?: string
          user_id?: string
          wondering_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_wondering_reactions_wondering_id_fkey"
            columns: ["wondering_id"]
            isOneToOne: false
            referencedRelation: "shared_wonderings"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_wondering_reads: {
        Row: {
          last_read_at: string
          space_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_read_at?: string
          space_key?: string
          user_id?: string
        }
        Update: {
          last_read_at?: string
          space_key?: string
          user_id?: string
        }
        Relationships: []
      }
      shared_wonderings: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          space_key: string
          status: string
          target_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          id?: string
          space_key?: string
          status?: string
          target_user_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          space_key?: string
          status?: string
          target_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      shopify_digital_access: {
        Row: {
          created_at: string
          id: string
          line_id: string
          order_sync_id: string
          owner_id: string
          revoked_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          line_id: string
          order_sync_id: string
          owner_id: string
          revoked_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          line_id?: string
          order_sync_id?: string
          owner_id?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shopify_digital_access_order_sync_id_fkey"
            columns: ["order_sync_id"]
            isOneToOne: false
            referencedRelation: "shopify_order_sync"
            referencedColumns: ["id"]
          },
        ]
      }
      shopify_order_sync: {
        Row: {
          canceled: boolean
          financial_status: string
          fulfillment_status: string
          id: string
          line_items: NonNullable<Json>
          owner_id: string | null
          provider_updated_at: string
          refunded: boolean
          shop: string
          shopify_order_id: string
          test: boolean
          tracking: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          canceled?: boolean
          financial_status?: string
          fulfillment_status?: string
          id?: string
          line_items?: NonNullable<Json>
          owner_id?: string | null
          provider_updated_at?: string
          refunded?: boolean
          shop: string
          shopify_order_id: string
          test?: boolean
          tracking?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          canceled?: boolean
          financial_status?: string
          fulfillment_status?: string
          id?: string
          line_items?: NonNullable<Json>
          owner_id?: string | null
          provider_updated_at?: string
          refunded?: boolean
          shop?: string
          shopify_order_id?: string
          test?: boolean
          tracking?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      shopify_webhook_events: {
        Row: {
          delivery_id: string
          finished_at: string | null
          payload_hash: string
          received_at: string
          shop: string
          state: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          delivery_id: string
          finished_at?: string | null
          payload_hash: string
          received_at?: string
          shop: string
          state?: string
          topic: string
        }
        Update: {
          delivery_id?: string
          finished_at?: string | null
          payload_hash?: string
          received_at?: string
          shop?: string
          state?: string
          topic?: string
        }
        Relationships: []
      }
      sky_watchlists: {
        Row: {
          kinds: string[]
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          kinds?: string[]
          owner_id?: string
          updated_at?: string
        }
        Update: {
          kinds?: string[]
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_messages: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          parts: NonNullable<Json>
          role: string
          session_id: string
          ui_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id?: string
          parts?: NonNullable<Json>
          role: string
          session_id: string
          ui_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          parts?: NonNullable<Json>
          role?: string
          session_id?: string
          ui_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "social_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      social_sessions: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      space_invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          id: string
          invited_by: string
          space_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by: string
          space_id: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string
          space_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "space_invites_space_id_fkey"
            columns: ["space_id"]
            isOneToOne: false
            referencedRelation: "spaces"
            referencedColumns: ["id"]
          },
        ]
      }
      space_members: {
        Row: {
          joined_at: string
          role: string
          space_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          role?: string
          space_id: string
          user_id: string
        }
        Update: {
          joined_at?: string
          role?: string
          space_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "space_members_space_id_fkey"
            columns: ["space_id"]
            isOneToOne: false
            referencedRelation: "spaces"
            referencedColumns: ["id"]
          },
        ]
      }
      spaces: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          current_period_end: string | null
          plan: string
          provider_customer_id: string | null
          provider_subscription_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_period_end?: string | null
          plan?: string
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          current_period_end?: string | null
          plan?: string
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      therapy_messages: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          parts: NonNullable<Json>
          role: string
          session_id: string
          ui_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id?: string
          parts?: NonNullable<Json>
          role: string
          session_id: string
          ui_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          parts?: NonNullable<Json>
          role?: string
          session_id?: string
          ui_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "therapy_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "therapy_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      therapy_sessions: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      topic_reading_jobs: {
        Row: {
          claim_token: string
          id: string
          owner_id: string
          page_key: string
          prior_status: string | null
          prior_updated_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claim_token?: string
          id?: string
          owner_id: string
          page_key: string
          prior_status?: string | null
          prior_updated_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          claim_token?: string
          id?: string
          owner_id?: string
          page_key?: string
          prior_status?: string | null
          prior_updated_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workbook_entries: {
        Row: {
          answer: string
          created_at: string
          data: NonNullable<Json>
          feedback: string
          id: string
          kind: string
          module: string
          owner_id: string
          prompt_key: string
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string
          created_at?: string
          data?: NonNullable<Json>
          feedback?: string
          id?: string
          kind?: string
          module?: string
          owner_id?: string
          prompt_key?: string
          question?: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          data?: NonNullable<Json>
          feedback?: string
          id?: string
          kind?: string
          module?: string
          owner_id?: string
          prompt_key?: string
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      workspace_wonderings: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          target_user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          target_user_id: string
          workspace_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          target_user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_wonderings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "spaces"
            referencedColumns: ["id"]
          },
        ]
      }
      written_text_records: {
        Row: {
          admission_id: string
          chart_snapshot: string | null
          content_sha256: string
          created_at: string
          feature: string
          id: string
          library_revision: string | null
          model: string | null
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          admission_id: string
          chart_snapshot?: string | null
          content_sha256: string
          created_at?: string
          feature: string
          id?: string
          library_revision?: string | null
          model?: string | null
          owner_id: string
        }
        Update: {
          admission_id?: string
          chart_snapshot?: string | null
          content_sha256?: string
          created_at?: string
          feature?: string
          id?: string
          library_revision?: string | null
          model?: string | null
          owner_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_space_invite: { Args: { _token: string }; Returns: string }
      active_grant_tier: { Args: { _user_id: string }; Returns: string }
      admin_ai_admission_exceptions: {
        Args: Record<PropertyKey, never>
        Returns: {
          admission_id: string
          created_at: string
          feature: string
          kind: string
          provider_state: string
          status: string
          user_id: string
        }[]
      }
      admin_ai_budget_overview: {
        Args: Record<PropertyKey, never>
        Returns: {
          enabled: boolean
          feature: string
          global_daily_cap: number
          members_24h: number
          reserved_now: number
          unlimited_daily_cap: number
          updated_at: string
          used_24h: number
          user_daily_cap: number
        }[]
      }
      admin_ai_pauses: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          message: string
          scope: string
        }[]
      }
      admin_ai_usage_report: {
        Args: { _days?: number }
        Returns: {
          calls: number
          calls_with_cost: number
          calls_with_tokens: number
          cost_usd: number
          feature: string
          input_tokens: number
          model: string
          output_tokens: number
        }[]
      }
      admin_april_events: {
        Args: { _kind?: string; _limit?: number }
        Returns: {
          created_at: string
          device: string
          duration_seconds: number
          kind: string
          label: string
          path: string
          visit_id: string
        }[]
      }
      admin_april_overview: {
        Args: Record<PropertyKey, never>
        Returns: {
          ai_uses_month: number
          clicks_30d: number
          counselor_sessions: number
          display_name: string
          found: boolean
          joined: string
          last_seen: string
          media_30d: number
          minutes_30d: number
          page_views_30d: number
          readings_ready: number
          readings_writing: number
          social_sessions: number
          visits_30d: number
          workbook_entries: number
        }[]
      }
      admin_april_usage: {
        Args: Record<PropertyKey, never>
        Returns: {
          credits: number
          feature: string
          uses: number
        }[]
      }
      admin_clear_ai_pause: { Args: { _scope: string }; Returns: boolean }
      admin_comic_dream_dates: {
        Args: { _user_ids: string[] }
        Returns: {
          dream_date: string
          user_id: string
        }[]
      }
      admin_comic_manifest: {
        Args: Record<PropertyKey, never>
        Returns: {
          birth_date: string
          birth_time: string
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string
          display_name: string
          email: string
          environment: string
          house_system: string
          lat: number
          lon: number
          paused_until: string
          place_label: string
          plan: string
          shipping_address: Json
          skip_months: string[]
          status: string
          subscription_id: string
          tz: string
          user_id: string
        }[]
      }
      admin_credit_usage: {
        Args: Record<PropertyKey, never>
        Returns: {
          credits: number
          display_name: string
          feature: string
          user_id: string
          uses: number
        }[]
      }
      admin_grant: {
        Args: {
          _credits: number
          _days: number
          _kind: string
          _note: string
          _tier: string
          _user_id: string
        }
        Returns: string
      }
      admin_growth_monthly: {
        Args: { _months?: number }
        Returns: {
          active: number
          month: string
          price_id: string
        }[]
      }
      admin_growth_stats: {
        Args: { _days?: number }
        Returns: {
          book_revenue_cents: number
          books_paid_recent: number
          books_paid_total: number
          books_shipped_total: number
          onboarded_total: number
          paid_recent: number
          paid_total: number
          signups_recent: number
          signups_total: number
        }[]
      }
      admin_integration_diagnostics: {
        Args: Record<PropertyKey, never>
        Returns: {
          integration: string
          last_at: string
          state: string
          total: number
        }[]
      }
      admin_list_admins: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          email: string
          joined: string
          user_id: string
        }[]
      }
      admin_member_emails: {
        Args: { _ids: string[] }
        Returns: {
          email: string
          id: string
        }[]
      }
      admin_member_plans: {
        Args: { _ids: string[] }
        Returns: {
          id: string
          tier: string
        }[]
      }
      admin_newsletter_audience: { Args: { _segment: string }; Returns: number }
      admin_payment_issues: {
        Args: Record<PropertyKey, never>
        Returns: {
          attempts: number
          environment: string
          event_id: string
          event_type: string
          last_error: string
          object_id: string
          received_at: string
          status: string
        }[]
      }
      admin_search: {
        Args: { _q: string }
        Returns: {
          detail: string
          id: string
          kind: string
          label: string
        }[]
      }
      admin_set_admin: {
        Args: { _email: string; _grant: boolean; _note?: string }
        Returns: string
      }
      admin_set_ai_budget: {
        Args: {
          _enabled: boolean
          _feature: string
          _global_daily_cap: number
          _unlimited_daily_cap: number
          _user_daily_cap: number
        }
        Returns: undefined
      }
      admin_signup_retention: {
        Args: Record<PropertyKey, never>
        Returns: {
          eligible: number
          months: number
          retained: number
        }[]
      }
      admin_upgrade_funnel: {
        Args: { _days?: number }
        Returns: {
          free_members: number
          paid_converts: number
          pricing_visitors: number
          upgrade_clickers: number
        }[]
      }
      admit_ai_request: {
        Args: {
          _feature: string
          _gate_cost?: number
          _key: string
          _mode?: string
          _snapshot?: Json
          _ttl_seconds?: number
          _user_id: string
        }
        Returns: {
          admission_id: string
          allowance: number
          artifact_ref: string
          cost: number
          outcome: string
        }[]
      }
      apply_shopify_order: {
        Args: { _allowed: string[]; _order: Json }
        Returns: string
      }
      can_open_chapter: {
        Args: { _area: string; _chapter: string }
        Returns: boolean
      }
      can_open_edition: { Args: { _edition: string }; Returns: boolean }
      can_read_shane_edition: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_read_zac_edition: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_view_investors: { Args: Record<PropertyKey, never>; Returns: boolean }
      claim_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      claim_app_email: {
        Args: { _key: string; _template: string }
        Returns: string
      }
      claim_book_gift: {
        Args: { _birth: Json; _shipping: Json; _token_hash: string }
        Returns: {
          edition: string
          format: string
          order_id: string
          recipient_birth: Json
          shipping_address: Json
        }[]
      }
      claim_referral: { Args: { _code: string }; Returns: string }
      claim_signup_bonus: { Args: Record<PropertyKey, never>; Returns: number }
      claim_topic_reading_job: {
        Args: { p_owner_id: string; p_page_key: string; p_regenerate?: boolean }
        Returns: {
          claimed: boolean
          job_id: string
          job_status: string
          quota_exceeded: boolean
        }[]
      }
      complete_topic_reading_job: {
        Args: {
          p_birth_saved_at: string
          p_content: string
          p_owner_id: string
          p_page_key: string
          p_provenance: Json
          p_status: string
          p_token: string
        }
        Returns: boolean
      }
      create_space: { Args: { _name: string }; Returns: string }
      credit_base: {
        Args: { _user_id: string }
        Returns: {
          base: number
          tier: string
          unlimited: boolean
        }[]
      }
      credit_cost: { Args: { _feature: string }; Returns: number }
      credit_status: {
        Args: { _user_id: string }
        Returns: {
          allowance: number
          tier: string
          unlimited: boolean
          used: number
        }[]
      }
      current_shared_space: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      dev_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          ai_credits_month: number
          ai_uses_month: number
          book_orders: number
          comic_subs: number
          contact_open: number
          creations: number
          credit_packs_cents: number
          events_24h: number
          members: number
          members_7d: number
          paid_live: number
          podcasts: number
          readings: number
          readings_7d: number
        }[]
      }
      edition_of_area: { Args: { _area: string }; Returns: string }
      edition_owner_emails: { Args: { _edition: string }; Returns: string[] }
      edition_share_targets: {
        Args: { _edition: string }
        Returns: {
          display_name: string
          target: string
        }[]
      }
      effective_entitlement: {
        Args: { _user_id: string }
        Returns: {
          editions: string[]
          is_admin: boolean
          paid: boolean
          shared_space: boolean
          tier: string
          unlimited: boolean
        }[]
      }
      ensure_shared_main_conversation: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      finish_topic_reading_core: {
        Args: {
          p_birth_saved_at: string
          p_content: string
          p_owner_id: string
          p_page_key: string
          p_provenance: Json
          p_status: string
          p_token: string
        }
        Returns: boolean
      }
      finish_topic_reading_job: {
        Args: {
          p_birth_saved_at: string
          p_content: string
          p_owner_id: string
          p_page_key: string
          p_status: string
          p_token: string
        }
        Returns: boolean
      }
      form_rate_ok: {
        Args: {
          _bucket: string
          _key: string
          _limit: number
          _window_seconds: number
        }
        Returns: boolean
      }
      get_document_overrides: {
        Args: Record<PropertyKey, never>
        Returns: {
          doc_key: string
          hidden: boolean
          note: string
          sort_order: number
          title: string
        }[]
      }
      has_active_subscription: {
        Args: { check_env?: string; user_uuid: string }
        Returns: boolean
      }
      has_paid_plan: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      in_shared_space: { Args: { _space: string }; Returns: boolean }
      investor_asset_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          area: string
          chapters: number
          checked_at: string
          words: number
        }[]
      }
      investor_metrics: {
        Args: Record<PropertyKey, never>
        Returns: {
          book_orders: number
          charts: number
          comic_subs: number
          members: number
          paid: number
          podcasts: number
          readings: number
        }[]
      }
      is_developer: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_shared_space_member: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_shared_space_user_id: { Args: { _user_id: string }; Returns: boolean }
      is_space_member: { Args: { _space_id: string }; Returns: boolean }
      is_space_owner: { Args: { _space_id: string }; Returns: boolean }
      mark_ai_provider: {
        Args: { _admission_id: string; _state: string }
        Returns: boolean
      }
      monitored_account_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      my_credit_balance: { Args: Record<PropertyKey, never>; Returns: number }
      my_edition_shares: {
        Args: { _edition: string }
        Returns: {
          area: string
          chapter_id: string
          chapter_title: string
          created_at: string
          ids: string[]
          recipient: string
          recipient_label: string
          scope: string
        }[]
      }
      my_founder_edition: { Args: Record<PropertyKey, never>; Returns: string }
      my_official_editions: {
        Args: Record<PropertyKey, never>
        Returns: {
          birth: Json
          birth_source: string
          display_name: string
          edition: string
          is_own: boolean
        }[]
      }
      my_received_gifts: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          edition: string
          format: string
          gift_message: string
          id: string
          pdf_ready: boolean
          recipient_name: string
          sender_name: string
          status: string
        }[]
      }
      my_referral_code: { Args: Record<PropertyKey, never>; Returns: string }
      my_shared_chapters: { Args: { _area: string }; Returns: string[] }
      my_shared_spaces: { Args: Record<PropertyKey, never>; Returns: string[] }
      owns_official_edition: { Args: { _edition: string }; Returns: boolean }
      plan_tier: { Args: { _user_id: string }; Returns: string }
      public_site_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          key: string
          value: Json
        }[]
      }
      recent_library_items: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          description: string
          id: string
          kind: string
          title: string
        }[]
      }
      record_ai_provider_usage: {
        Args: {
          _admission_id: string
          _cost: number
          _input: number
          _model: string
          _output: number
          _total: number
        }
        Returns: boolean
      }
      record_written_text: {
        Args: { _admission_id: string; _provenance: Json; _sha256: string }
        Returns: boolean
      }
      release_ai_request: {
        Args: { _admission_id: string; _reason: string }
        Returns: boolean
      }
      request_book_quote: { Args: { _order_id: string }; Returns: undefined }
      reserve_book_checkout: {
        Args: { p_order: string; p_owner: string }
        Returns: string
      }
      revoke_edition_shares: { Args: { _ids: string[] }; Returns: number }
      reward_referral: { Args: { _referred: string }; Returns: boolean }
      save_written_page: {
        Args: {
          p_content: string
          p_owner_id: string
          p_page_key: string
          p_provenance: Json
          p_section: string
          p_title: string
        }
        Returns: string
      }
      set_shared_space: { Args: { _space: string }; Returns: string }
      settle_ai_request: {
        Args: { _admission_id: string; _artifact_ref: string }
        Returns: string
      }
      share_edition: {
        Args: {
          _area?: string
          _chapter_id?: string
          _chapter_title?: string
          _edition: string
          _target: string
        }
        Returns: number
      }
      shared_member_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          user_id: string
        }[]
      }
      shared_unread_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          conversation_id: string
          unread_count: number
        }[]
      }
      shared_with_me: {
        Args: Record<PropertyKey, never>
        Returns: {
          area: string
          chapter_id: string
          chapter_title: string
          created_at: string
          edition: string
          owner_name: string
          scope: string
        }[]
      }
      workspace_member_directory: {
        Args: { _space_id: string }
        Returns: {
          display_name: string
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
