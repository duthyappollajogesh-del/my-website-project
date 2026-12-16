import React, { useState } from 'react';
import {
  MapPin,
  Search,
  ExternalLink,
  Calendar,
  Landmark,
  Dumbbell,
  Stethoscope,
  PhoneCall,
} from 'lucide-react';
import {
  ATHEIST_WELLNESS_EVENTS,
  CURATED_ATHEIST_PLACES,
  CURATED_SACRED_PLACES,
  EVENTS_AND_SAINTS,
} from '../data/catalog';
import type { UserPath } from '../types/app';

interface PlacesEventsWorkspaceProps {
  userPath: UserPath;
  consentLocation: boolean;
  onRequestLocationConsent: () => Promise<boolean>;
}

interface LivePlaceLink {
  name?: string;
  url: string;
}

export function PlacesEventsWorkspace({
  userPath,
  consentLocation,
  onRequestLocationConsent,
}: PlacesEventsWorkspaceProps) {
  const isAtheist = userPath === 'atheist';
  const [searchQuery, setSearchQuery] = useState('');
  const [liveSummary, setLiveSummary] = useState('');
  const [livePlaces, setLivePlaces] = useState<LivePlaceLink[]>([]);
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [eventFilter, setEventFilter] = useState<'all' | 'festival' | 'saint' | 'news'>('all');
  const [atheistCategoryFilter, setAtheistCategoryFilter] = useState<
    'all' | 'fitness' | 'psychiatric'
  >('all');

  const handleFindNearby = async () => {
    setErrorMsg('');
    if (!consentLocation) {
      const ok = await onRequestLocationConsent();
      if (!ok) return;
    }

    if (!('geolocation' in navigator)) {
      setErrorMsg(
        isAtheist
          ? 'Geolocation is not supported by your browser; search by city, gym, or psychiatric clinic instead.'
          : 'Geolocation is not supported by your browser; search by city or deity name instead.'
      );
      return;
    }

    setSearching(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const resp = await fetch('/api/places/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userPath,
              query:
                searchQuery.trim() ||
                (isAtheist
                  ? 'fitness centres, gyms, psychiatric clinics, mental health counseling centers'
                  : 'temples, mosques, churches, gurdwaras, monasteries'),
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            }),
          });
          const data = await resp.json();
          if (!resp.ok) throw new Error(data.error || 'Place search failed.');
          setLiveSummary(data.summary || '');
          setLivePlaces(data.places || []);
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch nearby places.');
        } finally {
          setSearching(false);
        }
      },
      () => {
        setSearching(false);
        setErrorMsg(
          isAtheist
            ? 'Location permission denied. You can still search by city, gym, or clinic name below.'
            : 'Location permission denied. You can still search by city or deity name below.'
        );
      },
      { timeout: 10000 }
    );
  };

  const handleGlobalSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/places/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery.trim(), userPath }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Place search failed.');
      setLiveSummary(data.summary || '');
      setLivePlaces(data.places || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to search places.');
    } finally {
      setSearching(false);
    }
  };

  const filteredCuratedSacred = CURATED_SACRED_PLACES.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return `${p.name} ${p.tradition} ${p.location} ${p.mainDeityOrFocus}`.toLowerCase().includes(q);
  });

  const filteredCuratedAtheist = CURATED_ATHEIST_PLACES.filter((p) => {
    if (atheistCategoryFilter !== 'all' && p.category !== atheistCategoryFilter) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return `${p.name} ${p.categoryLabel} ${p.location} ${p.servicesFocus}`
      .toLowerCase()
      .includes(q);
  });

  const activeEventsList = isAtheist ? ATHEIST_WELLNESS_EVENTS : EVENTS_AND_SAINTS;
  const filteredEvents = activeEventsList.filter(
    (item) => eventFilter === 'all' || item.kind === eventFilter
  );

  return (
    <div className="space-y-6">
      {/* Live Map & Place Search */}
      <section
        className={`widget-3d rounded-2xl p-6 space-y-4 border ${
          isAtheist
            ? 'bg-gradient-to-br from-white via-emerald-50/65 to-cyan-50/55 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/25 border-emerald-300/75 dark:border-slate-700'
            : 'bg-gradient-to-br from-white via-orange-50/65 to-amber-50/55 dark:from-slate-900 dark:via-slate-900 dark:to-orange-950/25 border-orange-300/75 dark:border-slate-700'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
              {isAtheist
                ? 'Fitness Centres, Gyms & Psychiatric Care Places'
                : 'Sacred Places, Pilgrimage & Heritage'}
            </h1>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              {isAtheist
                ? 'Search real fitness centres, gyms, running parks, psychiatric hospitals, and mental health counseling centres with verified clinical vs. general fitness notes.'
                : 'Search temples, mosques, churches, monasteries, and gurdwaras worldwide with proven history separated from traditional legend.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleFindNearby}
            disabled={searching}
            className={`btn-3d inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl text-white disabled:opacity-50 whitespace-nowrap shrink-0 ${
              isAtheist
                ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600'
                : 'bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>{searching ? 'Locating...' : 'Find Nearby (With Permission)'}</span>
          </button>
        </div>

        <form onSubmit={handleGlobalSearch} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isAtheist
                ? 'Search fitness centre, gym, psychiatrist, or city (e.g., NIMHANS Bengaluru, Gym near me, IHBAS Delhi)...'
                : 'Search by deity, place, or city (e.g., Mallanna Komuravelli, Bodh Gaya, Amritsar)...'
            }
            className={`widget-3d-tile flex-1 px-4 py-2.5 text-sm rounded-xl border bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
              isAtheist
                ? 'border-emerald-200 dark:border-slate-700 focus:ring-emerald-500'
                : 'border-orange-200 dark:border-slate-700 focus:ring-orange-500'
            }`}
          />
          <button
            type="submit"
            disabled={searching}
            className="btn-3d inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            <span>Search Maps</span>
          </button>
        </form>

        {isAtheist && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All Fitness & Psychiatric Places' },
                  { id: 'fitness', label: 'Fitness Centres & Gyms' },
                  { id: 'psychiatric', label: 'Psychiatric & Mental Health' },
                ] as const
              ).map((tab) => {
                const active = atheistCategoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAtheistCategoryFilter(tab.id)}
                    className={`btn-3d px-3.5 py-1.5 text-xs font-semibold rounded-xl border ${
                      active
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-emerald-200 dark:border-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 dark:text-teal-300">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>24/7 Free Mental Health Helpline (India Tele-MANAS): 14416</span>
            </p>
          </div>
        )}

        {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}

        {(liveSummary || livePlaces.length > 0) && (
          <div className="p-4 rounded-xl bg-stone-50 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700 space-y-3">
            {liveSummary && (
              <p className="text-sm text-stone-800 dark:text-slate-200 whitespace-pre-line">
                {liveSummary}
              </p>
            )}
            {livePlaces.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-stone-200 dark:border-slate-700">
                <p className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                  Verified Map Links &amp; Directions
                </p>
                <div className="flex flex-wrap gap-3">
                  {livePlaces.map((pl, idx) => (
                    <a
                      key={idx}
                      href={pl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-300 hover:underline"
                    >
                      <span>{pl.name || 'Open in Google Maps'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Curated Directory: Atheist Fitness/Psychiatric vs. Theist Sacred Places */}
      {isAtheist ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
              Verified Fitness Centres &amp; Psychiatric Care Directory
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCuratedAtheist.map((place) => {
              const isPsych = place.category === 'psychiatric';
              return (
                <article
                  key={place.id}
                  className={`widget-3d-tile rounded-2xl p-5 space-y-3 border ${
                    isPsych
                      ? 'bg-gradient-to-br from-white via-cyan-50/45 to-sky-50/40 dark:from-slate-900 dark:to-slate-900 border-cyan-200/85 dark:border-slate-700'
                      : 'bg-gradient-to-br from-white via-emerald-50/45 to-teal-50/40 dark:from-slate-900 dark:to-slate-900 border-emerald-200/85 dark:border-slate-700'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isPsych
                            ? 'text-cyan-700 dark:text-cyan-300'
                            : 'text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isPsych ? (
                          <Stethoscope className="w-3.5 h-3.5" />
                        ) : (
                          <Dumbbell className="w-3.5 h-3.5" />
                        )}
                        {place.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{place.location}</span>
                    </div>
                    <h3 className="text-base font-semibold text-stone-900 dark:text-slate-100">
                      {place.name}
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-slate-400">
                      Services: {place.servicesFocus} · Hours: {place.timings}
                    </p>
                  </div>

                  <div className="text-xs space-y-2 pt-2 border-t border-emerald-100 dark:border-slate-800 text-stone-700 dark:text-slate-300">
                    <p>
                      <span className="font-semibold text-stone-900 dark:text-slate-100">
                        Care / Facility Note:{' '}
                      </span>
                      {place.clinicalOrFacilityNote}
                    </p>
                    <p>
                      <span className="font-semibold text-stone-900 dark:text-slate-100">
                        Practical Guidance:{' '}
                      </span>
                      {place.practicalGuidance}
                    </p>
                    <p className="text-stone-500 dark:text-slate-400">Source: {place.source}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
              Heritage Landmarks (Proven History vs. Traditional Legend)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCuratedSacred.map((place) => (
              <article
                key={place.id}
                className="widget-3d-tile bg-gradient-to-br from-white via-orange-50/40 to-amber-50/35 dark:from-slate-900 dark:to-slate-900 border border-orange-200/80 dark:border-slate-700 rounded-2xl p-5 space-y-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-semibold text-orange-700 dark:text-orange-300">
                      {place.tradition}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{place.location}</span>
                  </div>
                  <h3 className="text-base font-semibold text-stone-900 dark:text-slate-100">
                    {place.name}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-slate-400">
                    Focus: {place.mainDeityOrFocus} · Timings: {place.timings}
                  </p>
                </div>

                <div className="text-xs space-y-2 pt-2 border-t border-orange-100 dark:border-slate-800 text-stone-700 dark:text-slate-300">
                  <p>
                    <span className="font-semibold text-stone-900 dark:text-slate-100">
                      Builder / Era:{' '}
                    </span>
                    {place.builderOrEra}
                  </p>
                  <p>
                    <span className="font-semibold text-stone-900 dark:text-slate-100">
                      Proven History:{' '}
                    </span>
                    {place.provenHistory}
                  </p>
                  <p>
                    <span className="font-semibold text-stone-900 dark:text-slate-100">
                      Traditional Legend:{' '}
                    </span>
                    {place.traditionalLegend}
                  </p>
                  <p className="text-stone-500 dark:text-slate-400">Source: {place.source}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Community Events, Thinkers/Saints & Verified Health Briefs */}
      <section
        className={`widget-3d rounded-2xl p-6 space-y-4 border ${
          isAtheist
            ? 'bg-gradient-to-br from-white via-teal-50/45 to-cyan-50/35 dark:from-slate-900 dark:to-slate-900 border-teal-200/80 dark:border-slate-700'
            : 'bg-gradient-to-br from-white via-amber-50/45 to-rose-50/35 dark:from-slate-900 dark:to-slate-900 border-amber-200/80 dark:border-slate-700'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar
              className={`w-5 h-5 ${
                isAtheist
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-orange-600 dark:text-orange-400'
              }`}
            />
            <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
              {isAtheist
                ? 'Fitness Meetups, Psychiatrists & Public Health Briefs'
                : 'Festivals, Historical Figures & Community Briefs'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {(['all', 'festival', 'saint', 'news'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setEventFilter(k)}
                className={`btn-3d px-3.5 py-1.5 text-xs font-semibold rounded-xl border capitalize ${
                  eventFilter === k
                    ? isAtheist
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-600'
                      : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-500'
                    : isAtheist
                      ? 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-emerald-200 dark:border-slate-700'
                      : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-orange-200 dark:border-slate-700'
                }`}
              >
                {k === 'all'
                  ? 'All'
                  : k === 'festival'
                    ? isAtheist
                      ? 'Fitness Events'
                      : 'Festivals'
                    : k === 'saint'
                      ? isAtheist
                        ? 'Psychiatrists'
                        : 'Saints & Thinkers'
                      : isAtheist
                        ? 'Health Briefs'
                        : 'News'}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-stone-200 dark:divide-slate-800">
          {filteredEvents.map((ev) => (
            <article key={ev.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                <span className="font-semibold text-teal-800 dark:text-teal-300">
                  {ev.tradition}
                </span>
                <span aria-hidden="true">·</span>
                <span>{ev.dateOrEra}</span>
              </div>
              <h3 className="text-sm font-semibold text-stone-900 dark:text-slate-100">{ev.title}</h3>
              <p className="text-xs text-stone-600 dark:text-slate-300">{ev.summary}</p>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Source: {ev.source}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
