"""Local or --live regression check for the single-page competition brief."""
import re
import sys
from pathlib import Path
from browser_check import browser_session, isolated_browser

ROOT = Path(__file__).resolve().parents[1]
FILE = ROOT / 'competition.html'
SITE = 'https://rufinomartin.github.io/pilatus/competition.html'


def verify():
    assert FILE.exists(), 'Missing standalone competition brief'
    target = SITE if '--live' in sys.argv else FILE.as_uri()
    with browser_session() as pw:
        browser = isolated_browser(pw)
        page = browser.new_page(viewport={'width': 1366, 'height': 768})
        errors = []
        page.on('request', lambda r: errors.append(r.url) if r.url.startswith('http') and r.url != SITE else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        response = page.goto(target)
        if target == SITE:
            assert response.ok and response.body() == FILE.read_bytes()
        page.evaluate('document.fonts.ready')
        rows = page.locator('[data-delivered]')
        expected = {'PC-12': 82, 'PC-24': 50, 'PC-21': 14, 'PC-7 MKX': 1}
        assert rows.count() == len(expected)
        for row, (label, count) in zip(rows.all(), expected.items()):
            assert label in row.inner_text() and int(row.get_attribute('data-delivered')) == count
            assert row.locator('svg').is_visible() and str(count) == row.locator('.qty').inner_text()
        assert sum(expected.values()) == 147
        assert [int(e.get_attribute('data-sales')) for e in page.locator('[data-sales]').all()] == [1181, 491]
        assert [int(e.get_attribute('data-region')) for e in page.locator('[data-region]').all()] == [776, 572, 190, 99, 35]
        body = page.locator('body').inner_text()
        for s in ['1,672', '170', '1,181', '491', '80.6%', 'King Air', 'Phenom', 'T-6', 'Grob', 'CrystalCare']:
            assert s in body, s
        print('Aircraft, sales and rival checks passed.')
        assert 'no sales split' in body.lower() or 'does not break out sales' in body.lower()
        assert '119m' in body, 'Show the known US sales & service figure before expanding notes'
        assert '12 went to Europe' in body, 'Include a regional competitor example on the sheet'
        assert 'not market shares' in body
        assert not page.locator('script').count()
        # Fixed benchmark: public year-end shipments and selected contract lots, separately.
        assert page.locator('#compare').count() == 1, 'Missing aircraft comparison'
        panels = ['props','jets','trainers']
        expected_series = [
            [[88,80,102,96,82],[49,56,55,56,51],[49,34,25,24,23]],
            [[45,40,47,51,50],[47,42,54,60,66],[27,29,31,26,30]],
            [[50,50,66,66,66],[0,0,0,0,49],[30,33,33,33,33],[18]*5,[14]*5],
        ]
        for group, series in zip(panels, expected_series):
            page.locator('label[for="'+group+'"]').click()
            view = page.locator('#view-'+group)
            assert view.is_visible() and page.locator('.marketView:visible').count()==1
            assert view.locator('.airframes tbody tr').count()==len(series)
            assert view.locator('.unitGrid tbody tr').count()==len(series)
            assert view.locator('svg polyline').count()==len(series)
            for tr in view.locator('.airframes tbody tr').all():
                assert tr.locator('th').count()==1 and tr.locator('td').count()==3
                assert all(c.inner_text().strip() for c in tr.locator('td').all())
                assert re.search(r'[€$]\d',tr.inner_text())
            for j,col in enumerate(zip(*series)):
                total=sum(col)
                assert int(view.locator('tfoot td').nth(j).inner_text())==total
                for i,num in enumerate(col):
                    cell=view.locator('.unitGrid tbody tr').nth(i).locator('td').nth(j)
                    assert cell.inner_text().split()==[f'{100*num/total:.1f}%',str(num)]
                    point=view.locator('svg polyline').nth(i).evaluate('(e,j)=>[e.points[j].x,e.points[j].y]',j)
                    assert abs(point[0]-(44+j*96))<.1 and abs(point[1]-(208-300*num/total))<.1
        assert 'cumulative' in view.inner_text().lower() and 'not deliveries' in view.inner_text().lower()
        page.locator('#trainers').focus()
        page.keyboard.press('ArrowLeft')
        assert page.locator('#jets').is_checked()
        page.locator('label[for="props"]').click()
        assert not page.locator('#sources').evaluate('e=>e.open')
        page.locator('#sources summary').click()
        refs = page.locator('.ref').evaluate_all('els => els.map(e=>[e.textContent,e.href])')
        sources = page.locator('ol a').evaluate_all('els => els.map(e=>[e.textContent.split(" ")[0],e.href])')
        assert sorted(set(map(tuple, refs))) == sorted(map(tuple, sources))
        assert len({url for _, url in sources}) == len(sources) and all(url.startswith('https://') for _, url in sources)
        page.keyboard.press('Enter')
        assert not page.locator('#sources').evaluate('e=>e.open')
        for width in (320, 390, 650, 768, 901, 1024, 1366, 1440):
            page.set_viewport_size({'width': width, 'height': 768})
            assert page.evaluate('document.documentElement.scrollWidth') <= width
            if width >= 1200:
                assert page.locator('#compare').bounding_box()['y'] < 1250
                assert page.evaluate('document.documentElement.scrollHeight') < 2120
        for width in (320, 390):
            phone = browser.new_page(is_mobile=True, viewport={'width': width, 'height': 800})
            phone.goto(target)
            phone.evaluate('document.fonts.ready')
            phone.locator('#sources summary').click()
            phone.locator('#servicesDetail summary').click()
            for key in panels:
                phone.locator('label[for='+key+']').click()
                assert phone.locator('#view-'+key).is_visible()
                assert phone.evaluate('document.documentElement.scrollWidth') <= width
            assert phone.evaluate('[innerWidth,document.documentElement.scrollWidth,visualViewport.scale]') == [width, width, 1]
            phone.close()
        page.emulate_media(media='print')
        printed = ' '.join(page.locator('body').inner_text().split())
        # Chromium emits explicit PDF page objects. Count leaves, not /Pages nodes.
        pdf = page.pdf(prefer_css_page_size=True, print_background=True)
        assert pdf.startswith(b'%PDF-') and len(re.findall(rb'/Type\s*/Page\b', pdf)) == 1
        for label in ('King Air', 'Phenom', 'Grob', 'CrystalCare', '119m', 'Rufino Martin'):
            assert label in printed, label
        page.emulate_media(media='screen')
        page.locator('#printGroup').check()
        for key in panels:
            page.locator('label[for='+key+']').click()
            page.emulate_media(media='print')
            assert page.locator('#view-'+key).is_visible()
            assert len(re.findall(rb'/Type\s*/Page\b',page.pdf(prefer_css_page_size=True)))==2
            page.emulate_media(media='screen')
        assert not errors, errors
        print(f'{len(sources)} source links matched; desktop, phone and single-page A4 checks passed.')
        browser.close()


if __name__ == '__main__':
    verify()
