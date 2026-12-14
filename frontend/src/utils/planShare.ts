import { PlanResponseData } from '../types/garden';
import { CurrencyCode, formatCurrencyWhole } from './currency';

export interface WhatsAppShareLabels {
  whatsappTitle: string;
  potsLabel: string;
  soilHeading: string;
  soilGardenSoil: string;
  soilCocopeat: string;
  soilCocopeatExpandsPrefix: string;
  soilCocopeatExpandsSuffix: string;
  soilVermicompost: string;
  soilNeemCake: string;
  unitKg: string;
  unitG: string;
  bagsHeading: string;
  whatsappExistingPots: string;
  wetWeightHeading: string;
  budgetHeading: string;
  whatsappSpecsHeading: string;
}

export function buildWhatsAppShareUrl(
  plan: PlanResponseData,
  selectedEntries: { plant_id: string; count: number }[],
  cocopeatExpandedL: number,
  labels: WhatsAppShareLabels,
  currency: CurrencyCode = 'USD'
): string {
  const plantsLine = selectedEntries
    .map((item) => `${item.plant_id.replace(/_/g, ' ')} × ${item.count}`)
    .join(', ');
  const bagsLine =
    plan.mode === 'existing_pots'
      ? labels.whatsappExistingPots
      : plan.containers.map((c) => `${c.count} × ${c.label.en}`).join(', ');
  const specsLines = plan.buying_specs.map((spec) => `• ${spec.title.en}`).join('\n');

  const text = [
    `*${labels.whatsappTitle}*`,
    `${plantsLine} (${plan.total_pots} ${labels.potsLabel})`,
    '',
    `*${labels.soilHeading} (${plan.soil_mix.total_volume_liters} L):*`,
    `• ${labels.soilGardenSoil}: ${plan.soil_mix.garden_soil_kg} ${labels.unitKg}`,
    `• ${labels.soilCocopeat}: ${plan.soil_mix.cocopeat_kg} ${labels.unitKg} ${labels.soilCocopeatExpandsPrefix}${cocopeatExpandedL} ${labels.soilCocopeatExpandsSuffix}`,
    `• ${labels.soilVermicompost}: ${plan.soil_mix.vermicompost_kg} ${labels.unitKg}`,
    `• ${labels.soilNeemCake}: ${plan.soil_mix.neem_cake_g} ${labels.unitG}`,
    '',
    `*${labels.bagsHeading}:* ${bagsLine}`,
    `*${labels.wetWeightHeading}* ~${plan.wet_weight_kg} ${labels.unitKg}`,
    `*${labels.budgetHeading} (${plan.budget_tier}):* ${formatCurrencyWhole(plan.cost_breakdown.total_inr, currency)}`,
    '',
    `*${labels.whatsappSpecsHeading}*`,
    specsLines,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
