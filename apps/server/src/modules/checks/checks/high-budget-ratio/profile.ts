// apps/server/src/modules/checks/checks/high-budget-ratio/profile.ts
//
// How the issue detail and its AI analysis treat this check's issues (docs/CHECK_PORTING.md).
// No shared sources: the cause is the campaign's own budget against its own spend, and the
// payload already carries both.

import type { IssueAnalysisCheckProfile } from '@argos/types';

export const highBudgetRatioProfile: IssueAnalysisCheckProfile = {
  payloadNotes: [
    'One issue per ENABLED Google Ads campaign holding a daily budget more than 5 times its average daily spend over the last 30 days. Nothing is broken: the budget is not describing what the campaign does, which makes account-level budget planning read wrong.',
    'payload.avgDailySpend is averaged over payload.daysWithSpend, the days the campaign actually SPENT, not over payload.daysInWindow. The query filters on cost > 0, so a day with no spend is absent rather than zero; averaging over the window would understate a campaign that runs intermittently and inflate its ratio.',
    'payload.budgetRatio = currentDailyBudget / avgDailySpend, always above 5. payload.suggestedDailyBudget is three times average daily spend, rounded, NOT five: a suggestion at the threshold would re-raise on the next normal week, so the advice leaves a 40% margin.',
    'payload.campaignUrl opens the campaign settings.',
    'payload.skipped: campaigns excluded before the ratio test, and why. shared_budget (the budget is shared, so one campaign does not own it), budget_below_floor (under $10 a day, where the ratio is noise), end_date_passed, too_few_spending_days (fewer than 2 days with spend, too little to average).',
    'A campaign that spends nothing in the window is invisible rather than raised, because no spend means no rows. The exposure runs the wrong way: a campaign holding a large budget and spending nothing is the case this check would most want to see, and it is the one case it cannot.',
    'Budget changes appear in change history as CAMPAIGN_BUDGET. A budget set for a seasonal peak and never brought back down is the usual cause.',
    'Severity: high when the excess daily budget is 500 or more, medium below.',
    'Measures: excess_daily_budget (primary; daily budget minus three times average daily spend), budget_to_spend_ratio, days_with_spend.',
    'issue.firstSeen is when this check first found the gap, not when the budget was set; the check is new, so the budget is usually older.',
  ].join('\n'),
  changeResourceTypes: ['CAMPAIGN_BUDGET', 'CAMPAIGN'],
  products: null,
};
