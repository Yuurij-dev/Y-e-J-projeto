
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "couple_invites": {
                  Row: {
                    "accepted_at": string | null,"accepted_by": string | null,"couple_id": string,"created_at": string,"created_by": string,"expires_at": string,"id": string,"revoked_at": string | null,"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"couple_id": string,"created_at"?: string,"created_by": string,"expires_at"?: string,"id"?: string,"revoked_at"?: string | null,"token_hash": string
                  }
                  Update: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string,"expires_at"?: string,"id"?: string,"revoked_at"?: string | null,"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "couple_invites_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"couple_members": {
                  Row: {
                    "avatar_path": string | null,"birthday": string | null,"couple_id": string,"display_name": string,"joined_at": string,"role": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"birthday"?: string | null,"couple_id": string,"display_name": string,"joined_at"?: string,"role"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "avatar_path"?: string | null,"birthday"?: string | null,"couple_id"?: string,"display_name"?: string,"joined_at"?: string,"role"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "couple_members_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"couple_quotes": {
                  Row: {
                    "author_id": string | null,"content": string,"couple_id": string,"created_at": string,"id": string,"is_featured": boolean,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"content": string,"couple_id"?: string,"created_at"?: string,"id"?: string,"is_featured"?: boolean,"updated_at"?: string
                  }
                  Update: {
                    "author_id"?: string | null,"content"?: string,"couple_id"?: string,"created_at"?: string,"id"?: string,"is_featured"?: boolean,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "couple_quotes_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"couples": {
                  Row: {
                    "created_at": string,"created_by": string | null,"featured_photo_path": string | null,"id": string,"name": string,"relationship_started_on": string | null,"timezone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"featured_photo_path"?: string | null,"id"?: string,"name"?: string,"relationship_started_on"?: string | null,"timezone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"featured_photo_path"?: string | null,"id"?: string,"name"?: string,"relationship_started_on"?: string | null,"timezone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"date_history": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"date_idea_id": string | null,"done_on": string | null,"id": string,"memory_id": string | null,"notes": string | null,"planned_for": string | null,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date_idea_id"?: string | null,"done_on"?: string | null,"id"?: string,"memory_id"?: string | null,"notes"?: string | null,"planned_for"?: string | null,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date_idea_id"?: string | null,"done_on"?: string | null,"id"?: string,"memory_id"?: string | null,"notes"?: string | null,"planned_for"?: string | null,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "date_history_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "date_history_date_idea_id_couple_id_fkey"
      columns: ["date_idea_id","couple_id"]
isOneToOne: false
      referencedRelation: "date_ideas"
      referencedColumns: ["id","couple_id"]
    },{
      foreignKeyName: "date_history_memory_id_couple_id_fkey"
      columns: ["memory_id","couple_id"]
isOneToOne: false
      referencedRelation: "memories"
      referencedColumns: ["id","couple_id"]
    }
                  ]
                },"date_ideas": {
                  Row: {
                    "budget": string,"category": string,"couple_id": string,"created_at": string,"created_by": string | null,"description": string | null,"duration": string,"id": string,"is_archived": boolean,"is_custom": boolean,"setting": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "budget"?: string,"category": string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"duration"?: string,"id"?: string,"is_archived"?: boolean,"is_custom"?: boolean,"setting"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "budget"?: string,"category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"duration"?: string,"id"?: string,"is_archived"?: boolean,"is_custom"?: boolean,"setting"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "date_ideas_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"dreams": {
                  Row: {
                    "achieved_on": string | null,"category": string,"couple_id": string,"created_at": string,"created_by": string | null,"description": string | null,"estimated_cost": number | null,"experience_report": string | null,"id": string,"image_path": string | null,"memory_id": string | null,"priority": number | null,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "achieved_on"?: string | null,"category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"estimated_cost"?: number | null,"experience_report"?: string | null,"id"?: string,"image_path"?: string | null,"memory_id"?: string | null,"priority"?: number | null,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "achieved_on"?: string | null,"category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"estimated_cost"?: number | null,"experience_report"?: string | null,"id"?: string,"image_path"?: string | null,"memory_id"?: string | null,"priority"?: number | null,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dreams_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "dreams_memory_id_couple_id_fkey"
      columns: ["memory_id","couple_id"]
isOneToOne: false
      referencedRelation: "memories"
      referencedColumns: ["id","couple_id"]
    }
                  ]
                },"goal_updates": {
                  Row: {
                    "author_id": string | null,"couple_id": string,"created_at": string,"goal_id": string,"id": string,"note": string | null,"progress": number
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"couple_id"?: string,"created_at"?: string,"goal_id": string,"id"?: string,"note"?: string | null,"progress": number
                  }
                  Update: {
                    "author_id"?: string | null,"couple_id"?: string,"created_at"?: string,"goal_id"?: string,"id"?: string,"note"?: string | null,"progress"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "goal_updates_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "goal_updates_goal_id_couple_id_fkey"
      columns: ["goal_id","couple_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["id","couple_id"]
    }
                  ]
                },"goals": {
                  Row: {
                    "category": string,"completed_at": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"deadline": string | null,"description": string | null,"id": string,"name": string,"progress": number,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string,"completed_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"deadline"?: string | null,"description"?: string | null,"id"?: string,"name": string,"progress"?: number,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "category"?: string,"completed_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"deadline"?: string | null,"description"?: string | null,"id"?: string,"name"?: string,"progress"?: number,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "goals_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"letters": {
                  Row: {
                    "author_id": string,"content": string,"couple_id": string,"created_at": string,"id": string,"letter_date": string,"media_paths": (string)[],"read_at": string | null,"recipient_id": string,"title": string,"updated_at": string,"visibility": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string,"content": string,"couple_id"?: string,"created_at"?: string,"id"?: string,"letter_date"?: string,"media_paths"?: (string)[],"read_at"?: string | null,"recipient_id": string,"title": string,"updated_at"?: string,"visibility"?: string
                  }
                  Update: {
                    "author_id"?: string,"content"?: string,"couple_id"?: string,"created_at"?: string,"id"?: string,"letter_date"?: string,"media_paths"?: (string)[],"read_at"?: string | null,"recipient_id"?: string,"title"?: string,"updated_at"?: string,"visibility"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "letters_couple_id_author_id_fkey"
      columns: ["couple_id","author_id"]
isOneToOne: false
      referencedRelation: "couple_members"
      referencedColumns: ["couple_id","user_id"]
    },{
      foreignKeyName: "letters_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "letters_couple_id_recipient_id_fkey"
      columns: ["couple_id","recipient_id"]
isOneToOne: false
      referencedRelation: "couple_members"
      referencedColumns: ["couple_id","user_id"]
    }
                  ]
                },"memories": {
                  Row: {
                    "category": string,"couple_id": string,"created_at": string,"created_by": string | null,"description": string | null,"id": string,"is_favorite": boolean,"location_name": string | null,"memory_date": string,"month_day": number | null,"place_id": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"is_favorite"?: boolean,"location_name"?: string | null,"memory_date": string,"month_day"?: never,"place_id"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"is_favorite"?: boolean,"location_name"?: string | null,"memory_date"?: string,"month_day"?: never,"place_id"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "memories_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "memories_place_id_couple_id_fkey"
      columns: ["place_id","couple_id"]
isOneToOne: false
      referencedRelation: "places"
      referencedColumns: ["id","couple_id"]
    }
                  ]
                },"memory_media": {
                  Row: {
                    "caption": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"height": number | null,"id": string,"media_type": string,"memory_id": string,"mime_type": string,"position": number,"size_bytes": number | null,"storage_path": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "caption"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"height"?: number | null,"id"?: string,"media_type": string,"memory_id": string,"mime_type": string,"position"?: number,"size_bytes"?: number | null,"storage_path": string,"width"?: number | null
                  }
                  Update: {
                    "caption"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"height"?: number | null,"id"?: string,"media_type"?: string,"memory_id"?: string,"mime_type"?: string,"position"?: number,"size_bytes"?: number | null,"storage_path"?: string,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "memory_media_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "memory_media_memory_id_couple_id_fkey"
      columns: ["memory_id","couple_id"]
isOneToOne: false
      referencedRelation: "memories"
      referencedColumns: ["id","couple_id"]
    }
                  ]
                },"places": {
                  Row: {
                    "address": string | null,"category": string,"couple_id": string,"created_at": string,"created_by": string | null,"description": string | null,"id": string,"is_favorite": boolean,"latitude": number,"longitude": number,"name": string,"photo_paths": (string)[],"status": string,"updated_at": string,"visited_on": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"is_favorite"?: boolean,"latitude": number,"longitude": number,"name": string,"photo_paths"?: (string)[],"status"?: string,"updated_at"?: string,"visited_on"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"is_favorite"?: boolean,"latitude"?: number,"longitude"?: number,"name"?: string,"photo_paths"?: (string)[],"status"?: string,"updated_at"?: string,"visited_on"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "places_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"special_dates": {
                  Row: {
                    "category": string,"couple_id": string,"created_at": string,"created_by": string | null,"description": string | null,"end_date": string | null,"event_date": string,"id": string,"remind_days_before": number | null,"repeats_yearly": boolean,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"end_date"?: string | null,"event_date": string,"id"?: string,"remind_days_before"?: number | null,"repeats_yearly"?: boolean,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"end_date"?: string | null,"event_date"?: string,"id"?: string,"remind_days_before"?: number | null,"repeats_yearly"?: boolean,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "special_dates_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"time_capsules": {
                  Row: {
                    "content": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"expectations": string | null,"id": string,"media_paths": (string)[],"opened_at": string | null,"opened_by": string | null,"opens_at": string,"personal_message": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"expectations"?: string | null,"id"?: string,"media_paths"?: (string)[],"opened_at"?: string | null,"opened_by"?: string | null,"opens_at": string,"personal_message"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "content"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"expectations"?: string | null,"id"?: string,"media_paths"?: (string)[],"opened_at"?: string | null,"opened_by"?: string | null,"opens_at"?: string,"personal_message"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "time_capsules_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_couple_invite":
{ Args: { "p_display_name": string,"p_token": string }; Returns: string
                           },
"attach_capsule_media":
{ Args: { "p_capsule_id": string,"p_paths": (string)[] }; Returns: undefined
                           },
"capsule_media_to_delete":
{ Args: { "p_capsule_id": string }; Returns: (string)[]
                           },
"create_couple":
{ Args: { "p_couple_name"?: string,"p_display_name": string }; Returns: string
                           },
"create_couple_invite":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"create_time_capsule":
{ Args: { "p_content": string,"p_expectations": string,"p_open_on": string,"p_personal_message": string,"p_title": string }; Returns: string
                           },
"delete_time_capsule":
{ Args: { "p_capsule_id": string }; Returns: (string)[]
                           },
"mark_letter_read":
{ Args: { "p_letter_id": string }; Returns: string
                           },
"open_time_capsule":
{ Args: { "p_capsule_id": string }; Returns: {
              "content": string,"created_at": string,"created_by": string,"expectations": string,"id": string,"media_paths": (string)[],"opened_at": string,"opened_by": string,"opens_at": string,"personal_message": string,"title": string
            }[]
                           },
"revoke_couple_invites":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
