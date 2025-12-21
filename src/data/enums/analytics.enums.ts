export enum GraphType {
  STANDARD = "STANDARD",
  GROWTH_INDEX = "GROWTH_INDEX",
  BASIC = "BASIC",
  SCORECARD = "SCORECARD",
  RANKINGS = "RANKINGS",
}

export enum KpiMetric {
  COUNT = "COUNT",
  AMOUNT = "AMOUNT",
}

export enum KpiMetricSubtype {
  SUM = "SUM",
  MINIMUM = "MINIMUM", 
  MAXIMUM = "MAXIMUM",
  AVERAGE = "AVERAGE",
}

export enum DurationType {
  TODAY = "TODAY",
  THIS_WEEK = "THIS_WEEK",
  THIS_MONTH = "THIS_MONTH",
  THIS_YEAR = "THIS_YEAR",
  LAST = "LAST",
  CUSTOM = "CUSTOM",
}

export enum DurationColumn {
  CREATED_AT = "created_at",
  UPDATED_AT = "updated_at",
}

export enum CompareType {
  PREVIOUS_PERIOD = "PREVIOUS_PERIOD",
  SAME_PERIOD_LAST_YEAR = "SAME_PERIOD_LAST_YEAR",
  CUSTOM = "CUSTOM",
}

export enum CompareObjective {
  POSITIVE = "POSITIVE",
  NEGATIVE = "NEGATIVE",
}

// Chart-specific enums
export enum ChartsGraphType {
  COLUMN = 'COLUMN',
  STACKED_COLUMN = 'STACKED_COLUMN',
  DONUT = 'DONUT',
  PIE = 'PIE',
  BAR = 'BAR',
  STACKED_BAR = 'STACKED_BAR',
  LINE = 'LINE',
  TABLE = 'TABLE',
  AREA = 'AREA',
}

export enum ChartsMeasure {
  COUNT = 'COUNT',
  AMOUNT = 'AMOUNT',
}

export enum ChartsMeasureSubtype {
  SUM = 'SUM',
  MINIMUM = 'MINIMUM',
  MAXIMUM = 'MAXIMUM',
  AVERAGE = 'AVERAGE',
}

export enum AnalyticsGroupingType {
  DAY = 'DAY',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
  CUSTOM = 'CUSTOM',
}

export enum AnalyticsSortByType {
  LABEL_ASCENDING = 'LABEL_ASCENDING',
  LABEL_DESCENDING = 'LABEL_DESCENDING',
  VALUE_ASCENDING = 'VALUE_ASCENDING',
  VALUE_DESCENDING = 'VALUE_DESCENDING',
  NONE = 'NONE',
}

export enum AnalyticsGroupingColumnType {
  STATIC = 'STATIC',
  FORMFIELD = 'FORMFIELD',
  ENTITY_MAPPING = 'ENTITY_MAPPING',
}

export enum AnalyticsDurationColumnType {
  STATIC = 'STATIC',
  FORMFIELD = 'FORMFIELD',
}

export enum AnalyticsDBFields {
  product_type_id = 'product_type_id',
  assigned_group_id = 'assigned_group_id', 
  incident_categorization_id = 'incident_categorization_id',
  is_active = 'is_active',
  case_status_id = 'case_status_id',
  case_sub_status_id = 'case_sub_status_id',
  created_by = 'created_by',
  created_at = 'created_at',
  updated_at = 'updated_at',
}

export enum ReportDBFields {
  product_type_id = 'product_type_id',
  assigned_group_id = 'assigned_group_id',
  incident_categorization_id = 'incident_categorization_id',
  is_active = 'is_active',
  case_status_id = 'case_status_id',
  case_sub_status_id = 'case_sub_status_id',
  created_at = 'created_at',
  updated_at = 'updated_at',
  created_by = 'created_by',
}

export enum RuleType {
  STATIC = 'STATIC',
  FORMFIELD = 'FORMFIELD',
  ENTITY_MAPPING = 'ENTITY_MAPPING',
}

export const AnalyticsDBFieldsLabels: Record<AnalyticsDBFields, string> = {
  [AnalyticsDBFields.product_type_id]: 'Product',
  [AnalyticsDBFields.assigned_group_id]: 'Department',
  [AnalyticsDBFields.incident_categorization_id]: 'Incident Categorization',
  [AnalyticsDBFields.is_active]: 'Incident Status',
  [AnalyticsDBFields.case_status_id]: 'Case Stage',
  [AnalyticsDBFields.case_sub_status_id]: 'Case Status',
  [AnalyticsDBFields.created_by]: 'Created By',
  [AnalyticsDBFields.created_at]: 'Created At',
  [AnalyticsDBFields.updated_at]: 'Updated At',
};

