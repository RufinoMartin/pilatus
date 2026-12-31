"""Build the comparison from dated source rows. No script or data fetch in the page."""
from html import escape
import re

# Keys used by the generated tables. The original overview owns sources 1–27.
SOURCES = {
    'ngx': ('BCA · Q1 2025 equipped prices, pp. 46, 48, 50',
        'https://aviationweek.com/system/files/datasheets/2025_PPH_CHARTS.pdf'),
    'g21': ('GAMA · 2021 year-end shipments',
        'https://gama.aero/wp-content/uploads/2021ShipmentReport-02-23-2022-0730.pdf'),
    'g22': ('GAMA · 2022 year-end shipments',
        'https://gama.aero/wp-content/uploads/2022ShipmentReport-0223-2023.pdf'),
    'g23': ('GAMA · 2023 year-end shipments',
        'https://gama.aero/wp-content/uploads/2023SHIPmentReport-02-21-2024.pdf'),
    'g24': ('GAMA · 2024 year-end shipments',
        'https://gama.aero/wp-content/uploads/2024ShipmentReport_2025-02-26.pdf'),
    'p23': ('Pilatus · 2023, aircraft in net sales, footnote 3',
        'https://oldwww.pilatus-aircraft.com/data/document/Pilatus-Aircraft-Ltd-Annual-Report-2023_65d49d5891e7a.pdf'),
    'stans': ('PlaneTrack · Pilatus final assembly at Stans',
        'https://planetrackapp.com/aviation/manufacturer/pilatus-aircraft'),
    'seville': ('Pilatus · Stans headquarters and Seville components',
        'https://www.pilatus-aircraft.com/en/news/pilatus-aircraft-iberica'),
    'daher': ('Daher Aircraft · TBM plant and headquarters',
        'https://www.daher.com/en/tbm-freedom-to-navigate-the-skies/'),
    'tex': ('Textron Aviation · Wichita headquarters',
        'https://media.txtav.com/251498-celebrating-more-than-half-a-century-of-legendary-service-in-the-air-capital-of-the-world-textron-aviation-marks-55-years-of-the-wichi'),
    'king': ('Textron Aviation · Beechcraft production',
        'https://txtav.com/en/journey/articles/articles/beechcraft-a-history'),
    'cj': ('Aircraft Insider · CJ4 production at Wichita',
        'https://www.aircraftinsider.com/textron-rolls-out-500th-citation-cj4-half-century-production-milestone-as-gen3-enters-service/'),
    't6': ('Textron Aviation Defense · T-6 manufacture',
        'https://media.txtav.com/219204-textron-aviation-defense-delivers-1-000th-beechcraft-t-6-texan-ii-global-fleet-surpasses-5m-flight-hour-milestone'),
    'emb': ('Embraer · São José dos Campos headquarters',
        'https://embraer.com/media-center/en/?mediatype=NEWS&detail=13785'),
    'ph': ('Embraer · Phenom 300E assembly in Florida',
        'https://embraer.com/media-center/en/?mediatype=NEWS&detail=28276'),
    'leo': ('Leonardo · Registered head office',
        'https://www.leonardo.com/en/contacts'),
    'ven': ('Leonardo · M-345 production in Italy',
        'https://leonardo.com/en/press-release-detail/-/detail/12-06-2025-the-m-345-enters-service-with-the-italian-air-force'),
    'grob': ('Grob Aircraft · Headquarters',
        'https://grob-aircraft.com/en/company.html'),
    'mat': ('TÜV SÜD · Grob production site and simulators',
        'https://grob-aircraft.com/files/content/PDFs/approvals/9100_Certification_EN.pdf'),
    'pc21': ('Infodefensa · Spain, second PC-21 package, 2023',
        'https://www.infodefensa.com/texto-diario/mostrar/4179809/espana-cierra-compra-segundo-lote-16-pc-21-simuladores-repuestos-240-millones'),
    'mkx': ('RateOne · Belgian training budget and scope, 2026',
        'https://www.rateone.be/luchtmacht-defensie/2026/04/02/pilatus-krijgt-het-contract-rateone-de-antwoorden'),
    'bel': ('Pilatus · Belgium, 18 aircraft and 20 years of support',
        'https://www.pilatus-aircraft.com/en/news/belgian-defense-selects-pc-7-mkx-for-its-basic-flight-training'),
    'g120': ('ANTARA · Indonesia, 18 Grob trainers, 2013',
        'https://en.antaranews.com/news/90801/indonesia-gets-delivery-of-first-4-grob-training-aircraft'),
    'italy': ('Leonardo · Italy, second M-345 contract, 2019',
        'https://leonardo.com/en/press-release-detail/-/detail/leonardo-awarded-300-million-euro-contract-to-supply-13-m-345s-to-the-italian-air-force-2'),
    'tun': ('FlightGlobal · Tunisia, T-6C modification, 2022',
        'https://flightglobal.com/fixed-wing/2022/07/textron-wins-90m-contract-modification-to-provide-tunisia-with-trainer-aircraft'),
    'fr': ('Pilatus · France, 17 plus 9 PC-21s',
        'https://www.pilatus-aircraft.com/en/news/the-french-air-force-buys-another-nine-pc-21'),
    'sp': ('Pilatus · Spain, 24 plus 16 PC-21s',
        'https://www.pilatus-aircraft.com/en/news/die-spanische-luftwaffe-kauft-weitere-16-pc-21-und-dazugehoerige-simulatoren'),
    'uk': ('Affinity · UK Prefect and Texan orders, including expansion',
        'https://www.affinityfts.co.uk/about-us/our-history/'),
    'swe': ('FlightGlobal · Sweden, seven plus three Grobs',
        'https://www.flightglobal.com/defence/swedish-air-force-receives-its-first-g120tp-basic-trainers/153008.article'),
    'crystal': ('Pilatus · CrystalCare for the PC-12 PRO, rates and scope',
        'https://pilatus-aircraft.com/assets/files/PC-12-PRO-CrystalCare-2026.pdf'),
    'parts': ('Textron Aviation · ProParts payment terms',
        'https://txtav.com/en/parts/featured/proparts-program'),
    'cae': ('CAE · Corporate headquarters',
        'https://www.cae.com/contact-us'),
    'eas': ('European Aircraft Sales · Danish headquarters',
        'https://europeanaircraftsales.com/european-aircraft-sales-a-s-appointed-cirrus-sales-agent-for-scandinavia-and-finland/'),
    'popa': ('SIMCOM · Pilatus Owners & Pilots Association terms',
        'https://pilatusowners.org/wp-content/uploads/2025/09/PC-12-Course-Information-Sheet-Rev-005-POPA-Website-EDITED-2.pdf'),
}

YEARS = range(2021, 2026)
# Model, company/brand, headquarters, main production site, price basis, source keys.
# Locations concern the operating company, not the ultimate holding company.
PILATUS = ('Pilatus Aircraft', 'Stans, Switzerland', 'Stans, Switzerland', 'stans seville')
TEXTRON = ('Textron Aviation', 'Wichita, KS, US', 'Wichita, KS, US', 'tex')
DAHER = ('Daher Aircraft', 'Tarbes, France', 'Tarbes, France', 'daher')
EMBRAER = ('Embraer', 'São José dos Campos, Brazil', 'Melbourne, FL, US', 'emb ph')
GROB = ('Grob Aircraft', 'Tussenhausen-Mattsies, Germany', 'Tussenhausen-Mattsies, Germany', 'grob mat')
LEONARDO = ('Leonardo', 'Rome, Italy', 'Venegono Superiore, Italy', 'leo ven')

# GAMA year-end model rows, not the manufacturer's accrual-based sales table.
# Keep 2021 predecessors visible in both the chart label and the methodology.
PROPS = [
    ('PC-12','PC-12 PRO',PILATUS,'$6.475m','NGX: $6.335m in Q1 2025','ngx', [88,80,102,96,82]),
    ('TBM 940/960','TBM 960',DAHER,'$5.621m','≈ $854k less than the PC-12 PRO','', [49,56,55,56,51]),
    ('King Air','Beechcraft King Air 360',TEXTRON,'$9.255m','360ER: $9.760m','', [49,34,25,24,23]),
]
JETS = [
    ('PC-24','PC-24',PILATUS,'$14.295m','', '', [45,40,47,51,50]),
    ('Phenom 300E','Phenom 300E',EMBRAER,'$13.395m','$900k less than the PC-24', '', [47,42,54,60,66]),
    ('CJ4 Gen2','Cessna Citation CJ4 Gen2',TEXTRON,'$12.800m','$1.495m less than the PC-24', '', [27,29,31,26,30]),
]

# Named training lots only. Keep pre-2021 awards in the opening stock. No attrition.
LOTS = {
    'PC-21': [(2017,17),(2021,9),(2020,24),(2023,16)],  # France, Spain
    'PC-7 MKX': [(2025,8),(2025,23),(2025,18)],  # Netherlands, France, Belgium
    'G 120TP': [(2016,23),(2021,7),(2022,3)],  # UK, Sweden
    'M-345': [(2019,18)],  # Italy
    'T-6C': [(2016,10),(2020,4)],  # UK
}


def orders(key):
    return [sum(n for year,n in LOTS[key] if year <= y) for y in YEARS]


TRAINERS = [
    ('PC-21','PC-21', PILATUS,'≈ €15m','Spain 2023 · €240m / 16, with simulators and spares','pc21',orders('PC-21')),
    ('PC-7 MKX','PC-7 MKX', PILATUS,'≈ €2.22m a year','Belgium 2025 · €40m a year / 18 for 20 years, including facilities and support, excluding fuel','mkx bel',orders('PC-7 MKX')),
    ('G 120TP','G 120TP · UK Prefect',GROB,'≈ $4m','Indonesia · $72m / 18, reported in 2013','g120 10',orders('G 120TP')),
    ('M-345','M-345',LEONARDO,'≈ €23.1m','Italy 2019 · €300m / 13, including ground training and five years of support','italy',orders('M-345')),
    ('T-6C','Beechcraft T-6C Texan II',('Textron Aviation Defense',TEXTRON[1],TEXTRON[2],'tex t6'),'≈ $11.25m','Tunisia 2022 · $90m / 8, contract amendment for the C variant only','tun',orders('T-6C')),
]

GROUPS = [
    ('props','Turboprops',PROPS,
     'Pilatus shipped fewer PC-12s and still gained share.',
     'PC-12 shipments fell from 88 to 82. The three lines together fell faster, from 186 to 156. That lifted the PC-12 from 47.3% to 52.6%.',
     'The 2021 TBM is the 940, then the 960 from 2022. The King Air line includes the 350i in 2021 and the 360/ER throughout. Excludes the TBM 910 and smaller King Air models. In 2023 GAMA counted 102 PC-12 shipments; Pilatus counted 101 in net sales. The chart uses GAMA. {p23}'),
    ('jets','Light jets',JETS,
     'PC-24 shipments rose, but its share fell.',
     'The Phenom 300E grew from 47 to 66 shipments, much faster than the PC-24. The PC-24 fell from 37.8% to 34.2% of these three jets.',
     'Only the 300E counts, not the original Phenom 300. Only the CJ4 Gen2 counts, not the entire Citation family. These are new shipments, not aircraft already flying.'),
    ('trainers','Trainers',TRAINERS,
     'The PC-7 MKX went from zero to 27.2% of these orders.',
     'The Netherlands (8), France (23) and Belgium (18) account for 49 of 180 aircraft in these deals by 2025. Only one PC-7 MKX was delivered that year. {1}',
     'Starting orders include France’s 17 and Spain’s 24 PC-21s. France added 9 in 2021 and Spain 16 in 2023. {fr sp} The UK ordered 23 Prefects and 14 Texans. Sweden added 7 Grobs in 2021 and 3 in 2022. {uk swe} Italy ordered 5 then 13 M-345s by 2019. {italy} The PC-7 MKX enters in 2025. Earlier orders stay in the total, even after delivery. These selected orders do not cover every buyer or every contract.'),
]


def source_links(brief):
    links = {number:(title, url) for title,url,number in re.findall(
        r'<a class="source" title="([^"]+)" href="([^"]+)"[^>]*>\[(\d+)\]', brief)}
    if len(links) != 27:
        raise ValueError('Check source IDs before extending the overview')
    ids = {key:key for key in links}
    entries = []
    for key,(title,url) in SOURCES.items():
        number = str(len(links)+1)
        ids[key] = number
        links[number] = escape(title),escape(url)
        entries.append('<li>'+link(number,*links[number],full=True)+'</li>')

    def refs(keys):
        return ''.join(link(ids[k],*links[ids[k]]) for k in keys.split())

    return refs,'\n'.join(entries)


def link(number,title,url,full=False):
    cls = 'source' if full else 'ref'
    return (f'<a class="{cls}" title="{title}" href="{url}" rel="noopener noreferrer" '
            f'target="_blank">[{number}]'+(' '+title if full else '')+'</a>')


# Directly keyed line styles plus a numeric equivalent for every point.
DASH = ['', '8 4', '2 4', '11 4 2 4', '4 3']


def diagram(name,rows,totals):
    out = [f'<svg viewBox="0 0 456 244" aria-hidden="true" class="trend">']
    for pct in (0,20,40,60):
        y = 208 - pct*3
        out.append(f'<path d="M44 {y}H428"/><text x="37" y="{y+4}" text-anchor="end">{pct}%</text>')
    for j,year in enumerate(YEARS):
        out.append(f'<text x="{44+j*96}" y="234" text-anchor="middle">{year}</text>')
    for i,row in enumerate(rows):
        values = row[-1]
        xy = [(44+96*j,208-300*n/totals[j]) for j,n in enumerate(values)]
        if any(y<28 for _,y in xy):
            raise ValueError('Adjust the share scale before extending the comparison')
        points = ' '.join(f'{x},{y:.3f}' for x,y in xy)
        out.append(f'<g class="s{i}"><polyline points="{points}" stroke-dasharray="{DASH[i] or "none"}"/>')
        for j,(x,y) in enumerate(xy):
            # The hollow ring also exposes the 2021 tie in turboprops.
            r = 6 if name=='props' and i==1 and j==0 else (3 if i else 4.5)
            out.append(f'<circle cx="{x}" cy="{y:.3f}" r="{r}"><title>{row[0]} · {2021+j}: {values[j]} / {totals[j]}</title></circle>')
        out.append('</g>')
    return ''.join(out)+'</svg>'


def panel(refs,key,label,rows,headline,story,method):
    military = key=='trainers'
    totals = list(map(sum, zip(*(r[-1] for r in rows), strict=True)))
    def cite(text):
        return re.sub(r'\{([a-z0-9 ]+)\}',lambda m: refs(m[1]),text)
    if military:
        pricing = ('<b>Trainer contracts, not aircraft prices.</b> Divide each deal by its aircraft count to see the scale. '
                   'The Belgian figure is annual. Different years, currencies and support packages make a price ranking misleading.')
        basis = 'Seven European countries · cumulative orders in selected deals, not deliveries'
        units = 'ordered'
        price_label = 'Package ÷ aircraft'
        sources = ''
    else:
        pricing = ('<b>New aircraft · Q1 2026.</b> BCA’s equipped prices in millions of US dollars, rounded to $1,000. '
                   'Options and discounts change the final bill. '+refs('25'))
        basis = 'Worldwide · share of shipments among these three aircraft lines only'
        units = 'shipped'
        price_label = 'Equipped price'
        sources = ' GAMA year-end reports '+refs('g21 g22 g23 g24 2')
    out = [f'<div class="marketView" id="view-{key}">',f'<p class="basis">{pricing}</p>',
           f'<table class="airframes" aria-label="{label}: manufacturers, locations and prices">',
           '<thead><tr><th>Aircraft and maker</th><th>Headquarters</th><th>Production site</th>',
           f'<th>{price_label}</th></tr></thead><tbody>']
    for i,(short,model,maker,price,note,keys,values) in enumerate(rows):
        company,hq,site,evidence=maker
        evidence += {'King Air':' king','CJ4 Gen2':' cj'}.get(short, '')
        out.append(f'<tr class="s{i}"><th scope="row"><b>{model}</b><small>{company}</small></th>'
                   f'<td data-label="HQ">{hq}</td><td data-label="Built in"><span>{site} {refs(evidence)}</span></td>'
                   f'<td data-label="{price_label}"><b>{price}</b>'
                   f'<small>{note} {refs(keys)}</small></td></tr>')
    out.append('</tbody></table>')
    if not military:
        out.append('<p class="footline">Main assembly sites shown. Pilatus also makes PC-24 structures and PC-12 wiring near Seville, Spain. '+refs('seville')+'</p>')
    out.append(f'<figure class="bench"><figcaption><strong>{headline}</strong><span>{basis} · 2021–25</span></figcaption>')
    out.append(f'<div class="plot">{diagram(key,rows,totals)}<div><table class="unitGrid" aria-label="{label}: share of selected {units} aircraft and units by year">')
    out.append('<thead><tr><th>Share / units</th>'+''.join(f'<th>{y}</th>' for y in YEARS)+'</tr></thead><tbody>')
    for i,(short,*_,values) in enumerate(rows):
        out.append(f'<tr class="s{i}"><th scope="row"><svg viewBox="0 0 28 8" aria-hidden="true"><path d="M0 4H28" stroke-dasharray="{DASH[i] or "none"}"/></svg>{short}</th>')
        for n,total in zip(values,totals):
            out.append(f'<td><b>{100*n/total:.1f}%</b> <span>{n}</span></td>')
        out.append('</tr>')
    out.append('</tbody><tfoot><tr><th>Total units</th>'+''.join(f'<td>{total}</td>' for total in totals)+'</tr></tfoot></table>')
    out.append(f'<p class="readout">{cite(story)}</p></div></div></figure>')
    out.append(f'<p class="footline"><b>What counts:</b> {cite(method)}{sources}</p></div>')
    return '\n'.join(out)


def extend(brief):
    refs, entries = source_links(brief)
    controls=[]
    views=[]
    for group in GROUPS:
        key, label = group[:2]
        checked = ' checked' if key=='props' else ''
        controls.append(f'<input type="radio" name="market" id="{key}" aria-controls="view-{key}"{checked}><label for="{key}">{label}</label>')
        views.append(panel(refs,*group))
    extra = f"""<section id="compare" aria-labelledby="compareTitle">
<h2 id="compareTitle">Aircraft prices and five-year trends</h2>
<p class="intro">Choose a group to compare manufacturers and see how their share changed. Each share is units divided by the group total that year, <b>not global market share</b> or revenue.</p>
<fieldset><legend>Aircraft group</legend>{''.join(controls)}{''.join(views)}</fieldset>
<label class="printOpt"><input type="checkbox" id="printGroup">Include the selected comparison on a second printed page</label>
<details id="servicesDetail"><summary>Service rivals, locations and fees</summary>
<div class="more">
<p><b>Maintenance.</b> Pilatus CrystalCare uses monthly and flight-hour rates. {refs('crystal')} Textron Aviation (Wichita, Kansas) offers ProAdvantage, including parts coverage. ProParts spreads costs over monthly payments. {refs('tex 14 parts')} No common public rate was verified for either plan.</p>
<p><b>Simulators and fleet support.</b> Grob makes training systems at Tussenhausen-Mattsies, Germany. {refs('mat 22')} No stand-alone simulator price was verified. Textron Aviation Defense’s US T-6 support award exceeds $150m over five years for the fleet, not per aircraft. {refs('9')}</p>
<p><b>PC-12 courses.</b> SIMCOM by CAE trains crews in Orlando, Florida, and Scottsdale, Arizona. Parent CAE is based in Saint-Laurent, Québec, Canada. {refs('15 cae')} The owners’ association lists a 10% discount on eligible courses, not a base fee. {refs('popa')}</p>
<p><b>Resale.</b> JetSwiss is based in Overland Park, Kansas, US; European Aircraft Sales in Odense, Denmark. Both are brokers rather than manufacturers. {refs('18 eas')} Two used PC-12 NGX asking prices in AvBuyer’s 2024 comparison were $6.4m and $6.8m. Neither is a broker fee or a closed sale. {refs('3')}</p>
</div><p class="footline">The PC-6, original PC-7 and PC-9 above are legacy support examples, not new-aircraft offers. Upgrades, interiors and repairs depend on the individual aircraft. No comparable annual volumes were verified for services or resale.</p></details>
</section>"""
    return brief.replace('<!--@@COMPARE@@-->',extra).replace('<!--@@SOURCES@@-->',entries)
