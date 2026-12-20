# Tariff X-Ray

Compare selected Bell Canada and TELUS wholesale fibre access, capacity, and install charges in CRTC orders 2024-261 and 2026-77. Search by tariff item family, provider, province, charge or speed tier. Comparable entries in a details panel have the same published speed tier or charge category across orders.

This is an intentionally small, hand-checked catalogue. Amounts are published order values in Canadian dollars. The displayed effective dates are the rates' headings in the original appendices. The final order also sets retroactive adjustment rules, which are linked in the relevant records. The catalogue does not calculate bills or represent every tariff amendment. The carrier pages and CRTC orders remain the authoritative sources.

<!-- coolcode:guide -->
Try TELUS in B.C. or Alberta. The 3 Gbps residential profile fits the $81.81 monthly wholesale band. One connection includes upload and download. Direct TELUS customers pay their agreed retail price. Change the number of lines sharing capacity to see why the access rate alone cannot explain a home bill.
<!-- /coolcode:guide -->

The [3 Gbps guide](https://coolcode.ca/tariffxray/telus-3-gigabit/) explains site visits, network interfaces, address restrictions and the approval date. See [TELUS Carrier Access Tariff 21462, Item 236](https://assets.ctfassets.net/fltupc9ltp8m/43q6X0TMOEevt7CO2ChLck/bd682a81a3cbb650386af6e8d9f30b34/item236.pdf#page=8), especially section 236.3A and pages 236-8 and 236-9. “Final” describes the order. The [July 2026 CRTC letter](https://crtc.gc.ca/eng/archive/2026/lt260730a.htm) records requests to review aspects of it. Check later decisions and tariffs before relying on these amounts.

The six comparison buttons use the 2026 appendix. The optional example divides a hypothetical full month of shared capacity equally across lines in the selected band, then adds one access charge. Only the displayed result is rounded to cents. The starting 500 lines and 100 blocks are illustrative assumptions. The example excludes interface fees, transaction charges, transport, equipment, support, taxes and negotiated terms. It cannot establish coverage, network performance, provider margins or a retail bill. Calculations stay in the browser. The URL fragment records the selected scenario for sharing.

The market is the service location. Retail subscribers buy a plan from their internet provider. Border duties on goods are a separate use of the word tariff. [CRTC order, Appendix 1](https://web.crtc.gc.ca/eng/archive/2026/2026-77.htm) · [CBSA import duties](https://www.cbsa-asfc.gc.ca/import/guide-3-eng.html)

## Build and edit

Run `python3 scripts/build.py` and `node --test tests/*.test.mjs`, then serve `dist/`. The optional `python3 tests/browser_smoke.py` uses Playwright Chromium. Set CHROMIUM_PATH to use an existing browser executable. All browsing and CSV export run locally after loading the generated catalogue. Edit `data/approved-rates.json` when adding a checked order. Verify the exact market, speed range, unit, order status, effective date and any retroactivity against the published appendix. Link original carrier material. The build has no network dependencies or scheduled refresh requirement.

## Sources

- [CRTC 2024-261](https://crtc.gc.ca/eng/archive/2024/2024-261.htm)
- [CRTC 2026-77](https://crtc.gc.ca/eng/archive/2026/2026-77.htm)
- [Bell Canada tariffs](https://www.bce.ca/regulatory/tariffs/bell-canada)
- [TELUS tariffs](https://www.telus.com/en/about/policies-and-disclosures/tariffs)

## Comparing bands and charges

The six controls show monthly access prices. The difference compares the other
published speed band from the same carrier and market. It excludes shared
capacity and service jobs. **See market rates** replaces the catalogue filters
with that carrier and market, including earlier orders and other charge types.
**Access entry and source** opens the selected band’s 2026 record.

**Share capacity** opens the illustrative calculation. The two lengths show one
access charge and the equal share of the monthly capacity pool on the same
scale, using unrounded values. The bar disappears for invalid inputs. Jumping
between sections keeps an existing shared scenario in the address bar.

Type a speed like 3000, 3,000 Mbps or 3 Gbps to mark every 2026 interval
that includes it. Bare numbers use Mbps. The highlight leaves the selected
rate alone so you can compare markets before choosing a price. An interval
match does not confirm that a profile is offered at a particular address.
