import { useEffect, useRef, useState, type RefObject } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useInvitation } from '../../context/InvitationContext';
import { wedding } from '../../data/wedding';
import type { Lang } from '../../data/translations';
import './DetailsSection.css';

/** Google Maps embed (no API key needed), UI labels in the page language. */
function mapEmbedSrc(lang: Lang): string {
  const { lat, lng, mapsQuery, zoom } = wedding.location;
  const params = new URLSearchParams({
    q: mapsQuery,
    ll: `${lat},${lng}`,
    z: String(zoom),
    hl: lang,
    output: 'embed',
  });
  return `https://maps.google.com/maps?${params}`;
}

/** Whether focus is inside the map iframe. With focus inside a
 *  cross-origin frame, Chrome gives the <iframe> no :focus, no
 *  :focus-within on its ancestors and no focus event — the parent
 *  window's blur (with the iframe as activeElement) is the reliable
 *  signal, and the window's focus event means focus came back out. */
function useFrameFocused(frameRef: RefObject<HTMLIFrameElement>): boolean {
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const onBlur = () => setFocused(document.activeElement === frameRef.current);
    const onFocus = () => setFocused(false);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [frameRef]);
  return focused;
}

/** Wedding details, inline on the page (was a modal behind a "Tap here"
 *  button). The dove paper cut-out stays as the section header — title
 *  and hairline only; the details themselves don't fit around the doves
 *  without shrinking the text, so they sit below it on the section
 *  background: date → schedule → map, captioned with the venue. The map
 *  is embedded right here so guests see the place without leaving the
 *  invitation. The dress code is its own section directly after this
 *  one (DressCodeSection).
 *
 *  Reveal: paper scale → title mask → hairline expands from center; then
 *  date rise → timeline hairline draws down while its rows fade in, same
 *  100/210/320ms offsets the modal used → map card rises, and the map
 *  itself fades in once loaded. */
export function DetailsSection() {
  const { lang, t } = useLanguage();
  const { isOpened } = useInvitation();
  const mapRef = useRef<HTMLIFrameElement>(null);
  const mapFocused = useFrameFocused(mapRef);
  // src only once the envelope is open, like the page's other below-the
  // -fold media — the embed is heavy and shouldn't compete with the
  // gate's first paint. The map fades in once *this* src has loaded (a
  // language switch reloads it in that language, so it fades again).
  const mapSrc = isOpened ? mapEmbedSrc(lang) : undefined;
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const mapLoaded = mapSrc !== undefined && loadedSrc === mapSrc;

  return (
    <section className="details-section section" aria-labelledby="details-title">
      <div className="section__inner">
        <div className="details-section__paper" data-reveal="scale">
          <img
            src={isOpened ? 'assets/flower-paper.png' : undefined}
            width={820}
            height={846}
            alt=""
            loading="lazy"
            decoding="async"
            aria-hidden="true"
          />
          <div className="details-section__header">
            <h2
              id="details-title"
              className="section-heading details-section__title"
              data-reveal="mask"
            >
              <span className="line">
                <span className="line__inner">{t('detailsTitle')}</span>
              </span>
            </h2>
            <span className="details-section__rule" data-reveal="fade" data-reveal-delay="140" />
          </div>
        </div>

        <div className="details-section__body">
          <p className="section-heading details-section__date" data-reveal="rise">
            {wedding.displayDate[lang]}
          </p>

          <ol className="details-section__timeline" data-reveal="fade">
            {wedding.schedule.map((item, i) => (
              <li
                key={item.time}
                className="details-section__entry"
                data-reveal="fade"
                data-reveal-delay={String(100 + i * 110)}
              >
                <span className="details-section__time">{item.time}</span>
                <span className="details-section__event">{item.title[lang]}</span>
              </li>
            ))}
          </ol>

          {/* the map as a small framed print, venue name as its caption */}
          <figure className="details-section__map" data-reveal="rise" data-reveal-delay="430">
            <div className="details-section__map-window">
              {/* shown while the embed loads, and if it never does */}
              <svg className="details-section__map-placeholder" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 22s7-6.6 7-12.2A7 7 0 0 0 5 9.8C5 15.4 12 22 12 22Z" />
                <circle cx="12" cy="9.8" r="2.6" />
              </svg>
              <iframe
                ref={mapRef}
                className={[
                  'details-section__map-frame',
                  mapLoaded && 'is-loaded',
                  mapFocused && 'is-focused',
                ]
                  .filter(Boolean)
                  .join(' ')}
                src={mapSrc}
                onLoad={() => mapSrc && setLoadedSrc(mapSrc)}
                title={`${t('mapLabel')}: ${wedding.venue[lang]}`}
                width={400}
                height={300}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <figcaption className="details-section__venue">
              <svg className="details-section__venue-pin" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 22s7-6.6 7-12.2A7 7 0 0 0 5 9.8C5 15.4 12 22 12 22Z" />
                <circle cx="12" cy="9.8" r="2.6" />
              </svg>
              {wedding.venue[lang]}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
