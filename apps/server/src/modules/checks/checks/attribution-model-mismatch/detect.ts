// apps/server/src/modules/checks/checks/attribution-model-mismatch/detect.ts
//
// The rule, pure. Spec 983564289, "How is the data processed", steps 2 to 7.
//
// Everything that survives is an action that drives bidding, sits on a rule-based model, and
// could be switched to data-driven today. The check reads configuration rather than performance,
// so the same run next week gives the same answer unless somebody changes a setting.

import type {
  AttributionConversionAction,
  AttributionDetection,
  AttributionSkipped,
} from '@argos/types';

/** attribution_model_settings.attribution_model, from google-ads-api 24.1.0. */
export const ATTRIBUTION_MODEL = {
  UNSPECIFIED: 0,
  EXTERNALLY_MANAGED: 1,
  LAST_CLICK: 101,
  FIRST_CLICK: 102,
  LINEAR: 103,
  TIME_DECAY: 104,
  POSITION_BASED: 105,
  DATA_DRIVEN: 106,
} as const;

/** attribution_model_settings.data_driven_model_status. Only AVAILABLE can be switched to. */
export const DATA_DRIVEN_AVAILABLE = 2;

/**
 * ConversionActionCategory values that carry revenue directly, from the installed library:
 * 4 PURCHASE, 10 SUBSCRIBE_PAID, 21 STORE_SALE.
 *
 * Whether the lead categories belong with them is a judgement about what the board should surface
 * first, and is open with Andrew. Today it decides nothing: the portfolio's single issue is a
 * PHONE_CALL_LEAD action, so only the medium row has a live example.
 */
export const REVENUE_CATEGORIES: ReadonlySet<number> = new Set([4, 10, 21]);

export function detect(
  actions: readonly AttributionConversionAction[],
  biddableCategories: ReadonlySet<number>,
): AttributionDetection {
  const findings: AttributionConversionAction[] = [];
  const skipped: AttributionSkipped[] = [];
  const drop = (action: AttributionConversionAction, reason: AttributionSkipped['reason']) =>
    skipped.push({
      actionName: action.name,
      reason,
      attributionModelName: action.attributionModelName,
    });

  for (const action of actions) {
    // Step 4. Removes 330 of the portfolio's 412 enabled actions on its own: most conversion
    // actions exist for reporting and are not in the Conversions column that bidding reads.
    if (!action.includeInConversionsMetric) {
      drop(action, 'not_in_conversions_metric');
      continue;
    }
    if (!action.primaryForGoal) {
      drop(action, 'not_primary_for_goal');
      continue;
    }
    if (!biddableCategories.has(action.category)) {
      drop(action, 'category_not_biddable');
      continue;
    }
    // Step 5. Already on the right model, or Google does not own the setting.
    if (action.attributionModel === ATTRIBUTION_MODEL.DATA_DRIVEN) {
      drop(action, 'already_data_driven');
      continue;
    }
    if (
      action.attributionModel === ATTRIBUTION_MODEL.EXTERNALLY_MANAGED ||
      action.attributionModel === ATTRIBUTION_MODEL.UNSPECIFIED
    ) {
      drop(action, 'externally_managed');
      continue;
    }
    // Step 6. Without an available model there is nothing to switch to, so the issue would name
    // an action nobody can take. 110 of the portfolio's 412 actions are NEVER_GENERATED.
    if (action.dataDrivenModelStatus !== DATA_DRIVEN_AVAILABLE) {
      drop(action, 'data_driven_not_available');
      continue;
    }
    findings.push(action);
  }

  return { findings, skipped };
}

export function severityFor(category: number): 'high' | 'medium' {
  return REVENUE_CATEGORIES.has(category) ? 'high' : 'medium';
}
