// apps/server/src/modules/checks/checks/attribution-model-mismatch/profile.ts
//
// How the issue detail and its AI analysis treat this check's issues (docs/CHECK_PORTING.md).
// No shared sources: the fault is a setting on the conversion action, and the payload carries
// both the setting and the funnel that explains why this action qualified when others did not.

import type { IssueAnalysisCheckProfile } from '@argos/types';

export const attributionModelMismatchProfile: IssueAnalysisCheckProfile = {
  payloadNotes: [
    'One issue per Google Ads conversion action that drives bidding, sits on a rule-based attribution model, and has a data-driven model available to switch to today. Until it is switched, the bidding algorithm credits the last click and nothing before it, so every earlier touch is undervalued.',
    'This check reads configuration, not performance. There is no spend window and no lookback, so the same run next week gives the same answer unless somebody changes a setting. stale_after is 30 days for the same reason: a settings issue stays true until someone acts, and a short window would mark a real unfixed issue as stale every few days.',
    'payload.currentModel is the numeric attribution model and payload.currentModelName its name: 101 Last Click, 102 First Click, 103 Linear, 104 Time Decay, 105 Position-Based. 106 Data-Driven and 1 externally managed are never raised. The spec lists current_model as a measure, but measures hold numbers only, so the name is here instead.',
    'payload.actionsOnRuleBased is how many actions on the same account are in this state, this one included. It is the primary measure, so an account with several appears several times with the same count.',
    'payload.biddableCategories is what the account actually bids on, from customer_conversion_goal. An action outside those categories is ignored, because changing its model would not change what the account optimises towards.',
    "payload.skipped is the funnel, and it is worth reading before acting: not_in_conversions_metric is by far the largest group (330 of the portfolio's 412 enabled actions on 9 October 2026), because most conversion actions exist for reporting and are not in the Conversions column that bidding reads. data_driven_not_available means there is no model to switch to yet; 110 of 412 actions are NEVER_GENERATED, which usually means the action has not had enough conversions.",
    "Severity: high when the action is in a category that carries revenue directly (4 PURCHASE, 10 SUBSCRIBE_PAID, 21 STORE_SALE), medium for any other biddable primary category such as calls, leads or sign-ups. Measured 9 October 2026, only the medium row has a live example: the portfolio's single issue is a PHONE_CALL_LEAD action. Whether the lead categories belong with the revenue ones is open with Andrew.",
    'Measures: actions_on_rule_based (primary).',
    'The fix is one setting in Google Ads, under Goals then Conversions, and it takes effect without a learning period because the model is already built. Attribution changes do not appear in change history as campaign edits, so change history is usually silent on both the cause and the fix.',
    'This check is quiet by design. The whole portfolio produced one issue on 9 October 2026, and the number only moves when someone adds a conversion action or Google generates a new data-driven model.',
  ].join('\n'),
  changeResourceTypes: ['CONVERSION_ACTION'],
  products: null,
};
