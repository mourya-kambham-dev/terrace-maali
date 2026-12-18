import { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { CityId } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

const CITY_FALLBACK: { id: CityId; name: string }[] = [
  { id: 'bengaluru', name: 'Bengaluru' },
  { id: 'delhi', name: 'Delhi NCR' },
  { id: 'mumbai', name: 'Mumbai / Coastal' },
  { id: 'chennai', name: 'Chennai' },
  { id: 'hyderabad', name: 'Hyderabad' },
  { id: 'pune', name: 'Pune' },
  { id: 'kolkata', name: 'Kolkata' },
];

export function ClimateAdvisorBanner() {
  const { city, setCity, cities, season, climateAdvice } = usePlanner();
  const [expanded, setExpanded] = useState(false);

  const cityOptions = cities.length > 0 ? cities : CITY_FALLBACK;

  const modeBadge =
    climateAdvice?.alert_mode === 'monsoon_shield'
      ? {
          bg: 'bg-sky-500/10 border-sky-500/30',
          pill: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
          icon: 'rainy',
        }
      : climateAdvice?.alert_mode === 'heatwave_alert'
        ? {
            bg: 'bg-amber-500/10 border-amber-500/30',
            pill: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
            icon: 'wb_sunny',
          }
        : climateAdvice?.alert_mode === 'winter_sweet_spot'
          ? {
              bg: 'bg-emerald-500/10 border-emerald-500/30',
              pill: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
              icon: 'eco',
            }
          : {
              bg: 'bg-surface border-border',
              pill: 'bg-raised text-accent-text',
              icon: 'thermostat',
            };

  return (
    <section
      aria-label="City and Micro-Climate Advisor"
      className={`rounded-2xl border p-3.5 transition-colors ${modeBadge.bg}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-[12px] font-semibold ${modeBadge.pill}`}>
            <MaterialIcon name={modeBadge.icon} size={15} />
            <span>{climateAdvice?.mode_title || `${season.toUpperCase()} Climate Mode`}</span>
          </span>
          {climateAdvice?.city && (
            <span className="font-body text-[12px] text-text-muted hidden sm:inline">
              {climateAdvice.city.climate_zone} · Peak {climateAdvice.city.peak_summer_c}°C
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="city-climate-select" className="sr-only">
            Select Indian city
          </label>
          <select
            id="city-climate-select"
            value={city}
            onChange={(e) => setCity(e.target.value as CityId)}
            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-surface border border-border font-label text-[12px] text-main focus:outline-none focus:border-selected-border"
          >
            {cityOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-surface border border-border font-label text-[12px] text-main hover:border-selected-border inline-flex items-center gap-1"
          >
            <span>{expanded ? 'Hide rules' : 'Climate rules'}</span>
            <MaterialIcon name={expanded ? 'expand_less' : 'expand_more'} size={16} />
          </button>
        </div>
      </div>

      {climateAdvice && (
        <p className="mt-2 font-body text-[13px] text-main leading-snug">
          <strong className="font-semibold">Soil & Watering:</strong> {climateAdvice.soil_mix_tweak}{' '}
          <span className="text-text-muted">{climateAdvice.watering_rule}</span>
        </p>
      )}

      {expanded && climateAdvice && (
        <div className="mt-3 pt-3 border-t border-border/60 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <h4 className="font-label text-[11px] uppercase tracking-wide text-text-muted mb-1.5">
              Micro-Climate Action Checklist
            </h4>
            <ul className="space-y-1">
              {climateAdvice.action_checklist.map((item) => (
                <li key={item} className="font-body text-[12.5px] text-main flex items-start gap-1.5">
                  <MaterialIcon name="check_circle" size={14} className="text-accent-text shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {climateAdvice.crop_alerts.length > 0 && (
            <div>
              <h4 className="font-label text-[11px] uppercase tracking-wide text-text-muted mb-1.5">
                Your Selected Crops in {climateAdvice.city.name} ({season})
              </h4>
              <div className="space-y-1.5">
                {climateAdvice.crop_alerts.map((alert) => (
                  <div
                    key={alert.plant_id}
                    className="rounded-xl bg-surface/80 border border-border px-2.5 py-1.5 flex items-start gap-2"
                  >
                    <MaterialIcon
                      name={
                        alert.status === 'thrives'
                          ? 'verified'
                          : alert.status === 'avoid'
                            ? 'warning'
                            : 'info'
                      }
                      size={15}
                      className={
                        alert.status === 'thrives'
                          ? 'text-emerald-600 shrink-0 mt-0.5'
                          : alert.status === 'avoid'
                            ? 'text-rose-600 shrink-0 mt-0.5'
                            : 'text-amber-600 shrink-0 mt-0.5'
                      }
                    />
                    <div className="text-[12px] leading-snug">
                      <span className="font-semibold text-main">{alert.plant_name}: </span>
                      <span className="text-text-muted">{alert.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
