export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      production_entries: {
        Row: {
          b_eth_month_prodn: number | null;
          b_eth_sales: number | null;
          b_eth_stock: number | null;
          b_eth_ytd_prod: number | null;
          bagasse_cb: number | null;
          bagasse_cons: number | null;
          bagasse_ob: number | null;
          bagasse_rec: number | null;
          batch_total_in_dips: number | null;
          bhy_cb: number | null;
          bhy_cons: number | null;
          bhy_ob: number | null;
          bhy_rec: number | null;
          boiler_feed_water_cons: number | null;
          boiler_slop_cons: number | null;
          boiler_steam_gen: number | null;
          c_eth_month_prodn: number | null;
          c_eth_sales: number | null;
          c_eth_stock: number | null;
          c_eth_ytd_prod: number | null;
          c_lye: number | null;
          coal_cb: number | null;
          coal_cons: number | null;
          coal_ob: number | null;
          coal_rec: number | null;
          conc_sp_wash_brix: number | null;
          created_at: string;
          csw_to_boiler: number | null;
          csw_to_boiler_result: number | null;
          cv1: number | null;
          cv2: number | null;
          cv3: number | null;
          date: string;
          dm_water_tank1: number | null;
          dm_water_tank2: number | null;
          ena_month_prodn: number | null;
          ena_sales: number | null;
          ena_stock: number | null;
          ena_ytd_prod: number | null;
          evap_feed_totaliser: number | null;
          f1: number | null;
          f2: number | null;
          f3: number | null;
          f4: number | null;
          f4_near_phe: number | null;
          f5: number | null;
          f6: number | null;
          feed_rate: number | null;
          ferm_wash_near_phe: number | null;
          ferm_wash_near_phe_result: number | null;
          fermenter_f1: number | null;
          fermenter_f1_result: number | null;
          fermenter_f2: number | null;
          fermenter_f2_result: number | null;
          fermenter_f3: number | null;
          fermenter_f3_result: number | null;
          fermenter_f4: number | null;
          fermenter_f4_result: number | null;
          fermenter_f5: number | null;
          fermenter_f5_result: number | null;
          fermenter_f6: number | null;
          fermenter_f6_result: number | null;
          fermenter_pf1_and_2: number | null;
          fermenter_pf1_and_2_result: number | null;
          fermenter_pf3: number | null;
          fermenter_pf3_result: number | null;
          filter_water: number | null;
          from_swst_to_evapn_feed: number | null;
          id: string;
          is_month_prodn: number | null;
          is_sales: number | null;
          is_stock: number | null;
          is_ytd_prod: number | null;
          lagoon_level_at_5am: number | null;
          molasses_batch_diff: number | null;
          molasses_day_tank: number | null;
          molasses_final_result: number | null;
          molasses_receiving_tank: number | null;
          molasses_storage_tank1: number | null;
          molasses_storage_tank2: number | null;
          molasses_totaliser_diff: number | null;
          pctp_inlet_totaliser: number | null;
          pf1: number | null;
          pf2: number | null;
          pf3: number | null;
          position_levels_final_output: number | null;
          power_from_dist_to_sugar: number | null;
          power_from_keb: number | null;
          power_from_sugar_to_dist: number | null;
          power_gen: number | null;
          power_in_house_cons: number | null;
          production_alcohol: number | null;
          production_bh_mol: number | null;
          production_de: number | null;
          production_ena: number | null;
          production_eth: number | null;
          production_eth_type: string | null;
          production_fe: number | null;
          production_fs_percent: number | null;
          production_is: number | null;
          production_trs_percent: number | null;
          production_wash_dist: number | null;
          production_yield: number | null;
          raw_water_tank1: number | null;
          raw_water_tank2: number | null;
          return_reading: number | null;
          rs_feed_tank_dip: number | null;
          s_eth_month_prodn: number | null;
          s_eth_sales: number | null;
          s_eth_stock: number | null;
          s_eth_ytd_prod: number | null;
          sales_daily_figures: string | null;
          sales_product_type: string | null;
          sales_product_value: number | null;
          slop_reading: number | null;
          soft_water: number | null;
          sp_wash_out_to_lagoon: number | null;
          sp_wash_out_to_lagoon_result: number | null;
          spent_wash_brix_from_plant: number | null;
          sugar_factory_balance: number | null;
          sugar_factory_base_value: number | null;
          sugar_factory_on_date: number | null;
          sugar_factory_to_date: number | null;
          timestamp: string;
          totaliser_total_in_tons: number | null;
          updated_at: string;
          user_id: string | null;
          wash_feed_as_per_plc: number | null;
          wht: number | null;
          wtp_raw_water_totaliser: number | null;
        };
        Insert: {
          b_eth_month_prodn?: number | null;
          b_eth_sales?: number | null;
          b_eth_stock?: number | null;
          b_eth_ytd_prod?: number | null;
          bagasse_cb?: number | null;
          bagasse_cons?: number | null;
          bagasse_ob?: number | null;
          bagasse_rec?: number | null;
          batch_total_in_dips?: number | null;
          bhy_cb?: number | null;
          bhy_cons?: number | null;
          bhy_ob?: number | null;
          bhy_rec?: number | null;
          boiler_feed_water_cons?: number | null;
          boiler_slop_cons?: number | null;
          boiler_steam_gen?: number | null;
          c_eth_month_prodn?: number | null;
          c_eth_sales?: number | null;
          c_eth_stock?: number | null;
          c_eth_ytd_prod?: number | null;
          c_lye?: number | null;
          coal_cb?: number | null;
          coal_cons?: number | null;
          coal_ob?: number | null;
          coal_rec?: number | null;
          conc_sp_wash_brix?: number | null;
          created_at?: string;
          csw_to_boiler?: number | null;
          csw_to_boiler_result?: number | null;
          cv1?: number | null;
          cv2?: number | null;
          cv3?: number | null;
          date: string;
          dm_water_tank1?: number | null;
          dm_water_tank2?: number | null;
          ena_month_prodn?: number | null;
          ena_sales?: number | null;
          ena_stock?: number | null;
          ena_ytd_prod?: number | null;
          evap_feed_totaliser?: number | null;
          f1?: number | null;
          f2?: number | null;
          f3?: number | null;
          f4?: number | null;
          f4_near_phe?: number | null;
          f5?: number | null;
          f6?: number | null;
          feed_rate?: number | null;
          ferm_wash_near_phe?: number | null;
          ferm_wash_near_phe_result?: number | null;
          fermenter_f1?: number | null;
          fermenter_f1_result?: number | null;
          fermenter_f2?: number | null;
          fermenter_f2_result?: number | null;
          fermenter_f3?: number | null;
          fermenter_f3_result?: number | null;
          fermenter_f4?: number | null;
          fermenter_f4_result?: number | null;
          fermenter_f5?: number | null;
          fermenter_f5_result?: number | null;
          fermenter_f6?: number | null;
          fermenter_f6_result?: number | null;
          fermenter_pf1_and_2?: number | null;
          fermenter_pf1_and_2_result?: number | null;
          fermenter_pf3?: number | null;
          fermenter_pf3_result?: number | null;
          filter_water?: number | null;
          from_swst_to_evapn_feed?: number | null;
          id?: string;
          is_month_prodn?: number | null;
          is_sales?: number | null;
          is_stock?: number | null;
          is_ytd_prod?: number | null;
          lagoon_level_at_5am?: number | null;
          molasses_batch_diff?: number | null;
          molasses_day_tank?: number | null;
          molasses_final_result?: number | null;
          molasses_receiving_tank?: number | null;
          molasses_storage_tank1?: number | null;
          molasses_storage_tank2?: number | null;
          molasses_totaliser_diff?: number | null;
          pctp_inlet_totaliser?: number | null;
          pf1?: number | null;
          pf2?: number | null;
          pf3?: number | null;
          position_levels_final_output?: number | null;
          power_from_dist_to_sugar?: number | null;
          power_from_keb?: number | null;
          power_from_sugar_to_dist?: number | null;
          power_gen?: number | null;
          power_in_house_cons?: number | null;
          production_alcohol?: number | null;
          production_bh_mol?: number | null;
          production_de?: number | null;
          production_ena?: number | null;
          production_eth?: number | null;
          production_eth_type?: string | null;
          production_fe?: number | null;
          production_fs_percent?: number | null;
          production_is?: number | null;
          production_trs_percent?: number | null;
          production_wash_dist?: number | null;
          production_yield?: number | null;
          raw_water_tank1?: number | null;
          raw_water_tank2?: number | null;
          return_reading?: number | null;
          rs_feed_tank_dip?: number | null;
          s_eth_month_prodn?: number | null;
          s_eth_sales?: number | null;
          s_eth_stock?: number | null;
          s_eth_ytd_prod?: number | null;
          sales_daily_figures?: string | null;
          sales_product_type?: string | null;
          sales_product_value?: number | null;
          slop_reading?: number | null;
          soft_water?: number | null;
          sp_wash_out_to_lagoon?: number | null;
          sp_wash_out_to_lagoon_result?: number | null;
          spent_wash_brix_from_plant?: number | null;
          sugar_factory_balance?: number | null;
          sugar_factory_base_value?: number | null;
          sugar_factory_on_date?: number | null;
          sugar_factory_to_date?: number | null;
          timestamp?: string;
          totaliser_total_in_tons?: number | null;
          updated_at?: string;
          user_id?: string | null;
          wash_feed_as_per_plc?: number | null;
          wht?: number | null;
          wtp_raw_water_totaliser?: number | null;
        };
        Update: {
          b_eth_month_prodn?: number | null;
          b_eth_sales?: number | null;
          b_eth_stock?: number | null;
          b_eth_ytd_prod?: number | null;
          bagasse_cb?: number | null;
          bagasse_cons?: number | null;
          bagasse_ob?: number | null;
          bagasse_rec?: number | null;
          batch_total_in_dips?: number | null;
          bhy_cb?: number | null;
          bhy_cons?: number | null;
          bhy_ob?: number | null;
          bhy_rec?: number | null;
          boiler_feed_water_cons?: number | null;
          boiler_slop_cons?: number | null;
          boiler_steam_gen?: number | null;
          c_eth_month_prodn?: number | null;
          c_eth_sales?: number | null;
          c_eth_stock?: number | null;
          c_eth_ytd_prod?: number | null;
          c_lye?: number | null;
          coal_cb?: number | null;
          coal_cons?: number | null;
          coal_ob?: number | null;
          coal_rec?: number | null;
          conc_sp_wash_brix?: number | null;
          created_at?: string;
          csw_to_boiler?: number | null;
          csw_to_boiler_result?: number | null;
          cv1?: number | null;
          cv2?: number | null;
          cv3?: number | null;
          date?: string;
          dm_water_tank1?: number | null;
          dm_water_tank2?: number | null;
          ena_month_prodn?: number | null;
          ena_sales?: number | null;
          ena_stock?: number | null;
          ena_ytd_prod?: number | null;
          evap_feed_totaliser?: number | null;
          f1?: number | null;
          f2?: number | null;
          f3?: number | null;
          f4?: number | null;
          f4_near_phe?: number | null;
          f5?: number | null;
          f6?: number | null;
          feed_rate?: number | null;
          ferm_wash_near_phe?: number | null;
          ferm_wash_near_phe_result?: number | null;
          fermenter_f1?: number | null;
          fermenter_f1_result?: number | null;
          fermenter_f2?: number | null;
          fermenter_f2_result?: number | null;
          fermenter_f3?: number | null;
          fermenter_f3_result?: number | null;
          fermenter_f4?: number | null;
          fermenter_f4_result?: number | null;
          fermenter_f5?: number | null;
          fermenter_f5_result?: number | null;
          fermenter_f6?: number | null;
          fermenter_f6_result?: number | null;
          fermenter_pf1_and_2?: number | null;
          fermenter_pf1_and_2_result?: number | null;
          fermenter_pf3?: number | null;
          fermenter_pf3_result?: number | null;
          filter_water?: number | null;
          from_swst_to_evapn_feed?: number | null;
          id?: string;
          is_month_prodn?: number | null;
          is_sales?: number | null;
          is_stock?: number | null;
          is_ytd_prod?: number | null;
          lagoon_level_at_5am?: number | null;
          molasses_batch_diff?: number | null;
          molasses_day_tank?: number | null;
          molasses_final_result?: number | null;
          molasses_receiving_tank?: number | null;
          molasses_storage_tank1?: number | null;
          molasses_storage_tank2?: number | null;
          molasses_totaliser_diff?: number | null;
          pctp_inlet_totaliser?: number | null;
          pf1?: number | null;
          pf2?: number | null;
          pf3?: number | null;
          position_levels_final_output?: number | null;
          power_from_dist_to_sugar?: number | null;
          power_from_keb?: number | null;
          power_from_sugar_to_dist?: number | null;
          power_gen?: number | null;
          power_in_house_cons?: number | null;
          production_alcohol?: number | null;
          production_bh_mol?: number | null;
          production_de?: number | null;
          production_ena?: number | null;
          production_eth?: number | null;
          production_eth_type?: string | null;
          production_fe?: number | null;
          production_fs_percent?: number | null;
          production_is?: number | null;
          production_trs_percent?: number | null;
          production_wash_dist?: number | null;
          production_yield?: number | null;
          raw_water_tank1?: number | null;
          raw_water_tank2?: number | null;
          return_reading?: number | null;
          rs_feed_tank_dip?: number | null;
          s_eth_month_prodn?: number | null;
          s_eth_sales?: number | null;
          s_eth_stock?: number | null;
          s_eth_ytd_prod?: number | null;
          sales_daily_figures?: string | null;
          sales_product_type?: string | null;
          sales_product_value?: number | null;
          slop_reading?: number | null;
          soft_water?: number | null;
          sp_wash_out_to_lagoon?: number | null;
          sp_wash_out_to_lagoon_result?: number | null;
          spent_wash_brix_from_plant?: number | null;
          sugar_factory_balance?: number | null;
          sugar_factory_base_value?: number | null;
          sugar_factory_on_date?: number | null;
          sugar_factory_to_date?: number | null;
          timestamp?: string;
          totaliser_total_in_tons?: number | null;
          updated_at?: string;
          user_id?: string | null;
          wash_feed_as_per_plc?: number | null;
          wht?: number | null;
          wtp_raw_water_totaliser?: number | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          full_name: string | null;
          id: string;
          updated_at: string | null;
          username: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          id: string;
          updated_at?: string | null;
          username?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          id?: string;
          updated_at?: string | null;
          username?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
